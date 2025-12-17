const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

// SQLite database
const db = new sqlite3.Database("database.db");

// --- DATABASE INITIALIZATION AND SCHEMA UPDATE ---
db.serialize(() => {
    // 1. Update the 'users' table to include a 'balance' column (and set initial value)
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY, 
        pin TEXT, 
        balance REAL DEFAULT 15000.00
    )`);
    
    // 2. Create a 'transactions' table to log every withdrawal (for history/auditing)
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        type TEXT,
        amount REAL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
    )`);

    // Ensure there is at least one test user with an initial balance
    db.get("SELECT COUNT(*) AS count FROM users", (err, row) => {
        if (err) throw err;
        if (row.count === 0) {
            // Initial balance of PHP 15000.00
            db.run("INSERT INTO users (id, pin, balance) VALUES (1, '1234', 15000.00)");
            console.log("Default User (ID 1) created with PIN 1234 and Balance 15000.00");
        }
    });
});

// --- Existing Endpoints (PIN Logic) ---

// Validate current PIN
app.post("/api/validate-pin", (req, res) => {
    // We assume ID 1 for simplicity in a single-user simulation
    const { pin } = req.body;
    db.get("SELECT pin FROM users WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        res.json({ success: row.pin === pin });
    });
});

// Change PIN
app.post("/api/change-pin", (req, res) => {
    const { currentPin, newPin } = req.body;

    if (!currentPin || !newPin || newPin.length !== 4) {
        return res.status(400).json({ success: false, error: "PIN must be 4 digits." });
    }

    db.get("SELECT pin FROM users WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        if (row.pin !== currentPin) return res.json({ success: false, error: "Current PIN is incorrect." });

        db.run("UPDATE users SET pin = ? WHERE id = 1", [newPin], function(err) {
            if (err) return res.status(500).json({ success: false, error: err.message });
            res.json({ success: true, message: "PIN successfully changed!" });
        });
    });
});

// --- NEW Endpoint: Balance Inquiry ---
app.get("/api/balance", (req, res) => {
    // Fetch the balance for the test user ID 1
    db.get("SELECT balance FROM users WHERE id = 1", (err, row) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        if (!row) return res.status(404).json({ success: false, error: "Account not found." });
        
        res.json({ success: true, balance: row.balance });
    });
});


// --- NEW Endpoint: Withdrawal ---
app.post("/api/withdraw", (req, res) => {
    const withdrawalAmount = parseInt(req.body.amount);
    const userId = 1; // Assuming the test user ID 1

    // 1. Client-side validation fallback
    if (isNaN(withdrawalAmount) || withdrawalAmount < 100 || withdrawalAmount > 20000 || withdrawalAmount % 100 !== 0) {
        return res.status(400).json({ success: false, error: "Invalid amount: must be ₱100–₱20,000 in multiples of ₱100." });
    }

    // SQLite Transaction Logic (Crucial for data integrity!)
    db.get("SELECT balance FROM users WHERE id = ?", [userId], (err, row) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        if (!row) return res.status(404).json({ success: false, error: "Account not found." });
        
        const currentBalance = row.balance;
        
        // 2. Insufficient Funds Check
        if (withdrawalAmount > currentBalance) {
            return res.status(400).json({ success: false, error: "Insufficient funds." });
        }

        // 3. Perform the Withdrawal (Start the database transaction)
        const newBalance = currentBalance - withdrawalAmount;
        
        db.serialize(() => {
            // Begin Transaction
            db.run("BEGIN TRANSACTION;"); 
            
            // 3a. Update the Balance (Minus it there)
            db.run("UPDATE users SET balance = ? WHERE id = ?", [newBalance, userId], function(err) {
                if (err) {
                    db.run("ROLLBACK;"); // Failure: Undo changes
                    return res.status(500).json({ success: false, error: "Update failed: " + err.message });
                }

                // 3b. Record the Transaction
                db.run("INSERT INTO transactions (user_id, type, amount) VALUES (?, ?, ?)", [userId, 'withdrawal', withdrawalAmount], function(err) {
                    if (err) {
                        db.run("ROLLBACK;"); // Failure: Undo changes
                        return res.status(500).json({ success: false, error: "Recording failed: " + err.message });
                    }

                    // 3c. Commit the Transaction (Success)
                    db.run("COMMIT;", function(err) {
                        if (err) {
                            // This scenario is rare, but handles commit errors
                            return res.status(500).json({ success: false, error: "Commit failed: " + err.message });
                        }
                        // Send success response with the new balance
                        res.json({ success: true, message: "Withdrawal successful.", newBalance: newBalance });
                    });
                });
            });
        }); // End db.serialize
    });
});


app.listen(PORT, () => console.log(`Server running on http://localhost:3000`));