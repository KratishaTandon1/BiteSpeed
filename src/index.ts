import express, { Request, Response } from 'express';
import { pool } from './db';

const app = express();
app.use(express.json());

app.post('/identify', async (req: Request, res: Response) => {
    const { email, phoneNumber } = req.body;

    if (!email && !phoneNumber) {
        return res.status(400).json({ error: 'Email or phone number is required' });
    }

    try {
        const searchResult = await pool.query(
            'SELECT * FROM "Contact" WHERE email = $1 OR "phoneNumber" = $2',
            [email, phoneNumber]
        );
        const matchedContacts = searchResult.rows;

        let mainPrimaryId: number;

        if (matchedContacts.length === 0) {
            const insertQuery = `
                INSERT INTO "Contact" (email, "phoneNumber", "linkPrecedence")
                VALUES ($1, $2, 'primary') RETURNING *
            `;
            const newContact = await pool.query(insertQuery, [email, phoneNumber]);
            mainPrimaryId = newContact.rows[0].id;
        } 
        else {
            const allPrimaryIds = Array.from(new Set(
                matchedContacts.map(c => c.linkedId || c.id)
            )).sort((a, b) => (a as number) - (b as number));

            mainPrimaryId = allPrimaryIds[0] as number;

            const isEmailNew = email && !matchedContacts.some(c => c.email === email);
            const isPhoneNew = phoneNumber && !matchedContacts.some(c => c.phoneNumber === phoneNumber);

            if (isEmailNew || isPhoneNew) {
                await pool.query(
                    'INSERT INTO "Contact" (email, "phoneNumber", "linkedId", "linkPrecedence") VALUES ($1, $2, $3, \'secondary\')',
                    [email, phoneNumber, mainPrimaryId]
                );
            }

            if (allPrimaryIds.length > 1) {
                const otherPrimaryIds = allPrimaryIds.slice(1);
                await pool.query(
                    `UPDATE "Contact" 
                     SET "linkedId" = $1, "linkPrecedence" = 'secondary', "updatedAt" = NOW() 
                     WHERE id = ANY($2) OR "linkedId" = ANY($2)`,
                    [mainPrimaryId, otherPrimaryIds]
                );
            }
        }

        const finalResult = await pool.query(
            'SELECT * FROM "Contact" WHERE id = $1 OR "linkedId" = $1 ORDER BY "createdAt" ASC',
            [mainPrimaryId]
        );

        const rows = finalResult.rows;
        const emails = Array.from(new Set(rows.map(r => r.email).filter(Boolean)));
        const phoneNumbers = Array.from(new Set(rows.map(r => r.phoneNumber).filter(Boolean)));
        const secondaryContactIds = rows
            .filter(r => r.linkPrecedence === 'secondary')
            .map(r => r.id);

        return res.json({
            contact: {
                primaryContactId: mainPrimaryId,
                emails,
                phoneNumbers,
                secondaryContactIds
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});