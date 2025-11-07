//index.js
const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  user: 'nprsAPITest',
  password: 'nprs@2025',
  server: '172.16.5.104',
  database: 'NPRSv4',
  options: { encrypt: false, enableArithAbort: true },
};

sql.connect(dbConfig)
  .then(() => console.log('Connected to SQL Server'))
  .catch(err => console.error('Database connection failed:', err));

// Verify birth info
app.post('/api/verify-birth', async (req, res) => {
  const { fullName, dateOfBirth, placeOfBirth, gender } = req.body;

  try {
    const pool = await sql.connect(dbConfig);
    const result = await pool
      .request()
      .input('fullName', sql.NVarChar, fullName)
      .input('dateOfBirth', sql.Date, dateOfBirth)
      .input('placeOfBirth', sql.NVarChar, placeOfBirth)
      .input('gender', sql.NVarChar, gender)
      .query(`
        SELECT COUNT(*) AS count
        FROM BirthRecords
        WHERE fullName = @fullName
          AND dateOfBirth = @dateOfBirth
          AND placeOfBirth = @placeOfBirth
          AND gender = @gender
      `);

    if (result.recordset[0].count > 0) {
      res.json({ isValid: true });
    } else {
      res.json({ isValid: false, message: 'Record not found in database.' });
    }
  } catch (error) {
    res.status(500).json({ isValid: false, message: error.message });
  }
});

// Save birth record
app.post('/api/save-birth-record', async (req, res) => {
  const { fullName, dateOfBirth, placeOfBirth, gender, serviceNeeded } = req.body;

  try {
    const pool = await sql.connect(dbConfig);
    await pool
      .request()
      .input('fullName', sql.NVarChar, fullName)
      .input('dateOfBirth', sql.Date, dateOfBirth)
      .input('placeOfBirth', sql.NVarChar, placeOfBirth)
      .input('gender', sql.NVarChar, gender)
      .input('serviceNeeded', sql.NVarChar, serviceNeeded)
      .query(`
        INSERT INTO BirthRecords (fullName, dateOfBirth, placeOfBirth, gender, serviceNeeded)
        VALUES (@fullName, @dateOfBirth, @placeOfBirth, @gender, @serviceNeeded)
      `);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));
