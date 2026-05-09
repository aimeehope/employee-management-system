const mysql2=require('mysql2');
const express=require('express');
const cors=require('cors');
const app=express();
app.use(cors());
app.use(express.json());
const db = mysql2.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "Employee_management"
});

db.connect((err) => {
    if (err) {
        console.log(err);
    } else {
        console.log("Database connected");
        // Create tables if they don't exist
        createTables();
    }
});

function createTables() {
    const createTablesSQL = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL DEFAULT 'employee',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS staffs (
            staffId INT AUTO_INCREMENT PRIMARY KEY,
            stafffirstname VARCHAR(50) NOT NULL,
            stafflastname VARCHAR(50) NOT NULL,
            staffphone VARCHAR(20),
            staffposition VARCHAR(100),
            staffgender VARCHAR(10),
            dob DATE,
            salary DECIMAL(10,2),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS departments (
            departmentId INT AUTO_INCREMENT PRIMARY KEY,
            departmentname VARCHAR(100) NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS \`leave\` (
            leaveId INT AUTO_INCREMENT PRIMARY KEY,
            leavecode VARCHAR(50) NOT NULL,
            staffId INT,
            departmentId INT,
            leaveperiod VARCHAR(100),
            date_issues DATE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS adverts (
            advertId INT AUTO_INCREMENT PRIMARY KEY,
            advert_title VARCHAR(255) NOT NULL,
            advert_description TEXT,
            advert_type VARCHAR(50),
            valid_until DATE,
            post_date DATE,
            status VARCHAR(10) DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS jobposts (
            jobId INT AUTO_INCREMENT PRIMARY KEY,
            job_title VARCHAR(255) NOT NULL,
            job_description TEXT,
            department VARCHAR(100),
            require_qualification TEXT,
            experience VARCHAR(100),
            post_date DATE,
            deadline DATE,
            status VARCHAR(10) DEFAULT 'open',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
    ];

    createTablesSQL.forEach((sql, index) => {
        db.query(sql, (err) => {
            if (err) {
                console.log(`Error creating table ${index + 1}:`, err);
            } else {
                console.log(`Table ${index + 1} created or already exists`);
            }
        });
    });

    const insertAdmin = `INSERT IGNORE INTO users (username, password, role) VALUES ('admin', 'admin123', 'hr')`;
    db.query(insertAdmin, (err) => {
        if (err) {
            console.log('Error creating default admin user:', err);
        } else {
            console.log('Default admin user created or already exists (username: admin, password: admin123)');
        }
    });
}

app.get('/', (req, res) => {
    res.send('Employee management backend is running');
});

function checkRole(requiredRole) {
    return (req, res, next) => {
        const role = req.body?.role || req.headers['x-user-role'];
        if (!role) {
            return res.status(401).json({ error: "Role required" });
        }
        if (role !== requiredRole) {
            return res.status(403).json({ error: "Forbidden: insufficient privileges" });
        }
        next();
    };
}

app.post("/createaccount", async (req, res) => {
    console.log("Account creation attempt");
    const { username, password, role = 'employee' } = req.body;

    // Only HR users may create new HR accounts.
    if (role === 'hr') {
        const userRole = req.headers['x-user-role'];
        if (!userRole || userRole !== 'hr') {
            return res.status(403).json({ error: "Forbidden: only HR can create HR accounts" });
        }
    }

    const sql = "INSERT INTO users (username,password,role) VALUES (?,?,?)";
    db.query(sql, [username, password, role], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to create account" });
        } else {
            res.status(201).json({ message: "Account created successfully" });
        }
    });
});
app.post("/login", async (req, res) => {
    console.log("Login attempt");
    const { username, password } = req.body;
    const sql = "SELECT * FROM users WHERE username=? AND password=?";
    db.query(sql, [username, password], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "failed to login" });
        } else {
            if (result.length > 0) {
                res.status(200).json({ message: "Login successful", user: result[0] });
            } else {
                res.status(401).json({ error: "Invalid username or password" });
            }
        }
    });
});

app.post('/staffs', checkRole("hr"), (req, res) => {
    const { stafffirstname,stafflastname,staffphone,staffposition,staffgender,dob,salary } = req.body;
    const sql = "INSERT INTO staffs(stafffirstname, stafflastname, staffphone, staffposition, staffgender, dob, salary) VALUES (?, ?, ?, ?, ?, ?, ?)";

  db.query(sql, [stafffirstname, stafflastname, staffphone, staffposition, staffgender, dob, salary], (err, result) => {
    if (err) {
      console.log(err);
      res.status(500).json({ error: "Failed to add staff" });
    } else {
      res.status(201).json({ message: "Staff added successfully" });
    }
  });
});
app.get('/staffs', checkRole("hr"), (req, res) => {
    const sql = "SELECT * FROM staffs";
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to fetch staffs" });
        } else {
            res.status(200).json({ data: result });
        }
    });
});
app.put('/staffs/:id', checkRole("hr"), (req, res) => {
    const staffId = req.params.id;
    const { stafffirstname,stafflastname,staffphone,staffposition,staffgender,dob,salary } = req.body;
    const sql = "UPDATE staffs SET stafffirstname=?, stafflastname=?, staffphone=?, staffposition=?, staffgender=?, dob=?, salary=? WHERE staffId=?";
    db.query(sql, [stafffirstname, stafflastname, staffphone, staffposition, staffgender, dob, salary, staffId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to update staff" });
        } else {
            res.status(200).json({ message: "Staff updated successfully" });
        }
    });
});
app.delete('/staffs/:id', checkRole("hr"), (req, res) => {
    const staffId = req.params.id;
    const sql = "DELETE FROM staffs WHERE staffId=?";
    db.query(sql, [staffId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to delete staff" });
        } else {
            res.status(200).json({ message: "Staff deleted successfully" });
        }
    });
});
app.post('/departments', checkRole("hr"), (req, res) => {
    const { departmentname } = req.body;
    const sql = "INSERT INTO departments(departmentname) VALUES (?)";
    db.query(sql, [departmentname], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to add department" });
        } else {
            res.status(201).json({ message: "Department added successfully" });
        }
    });
});
app.get('/departments', (req, res) => {
    const sql = "SELECT * FROM departments";
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to fetch departments" });
        } else {
            res.status(200).json({ data: result });
        }
    });
});
app.put('/departments/:id', checkRole("hr"), (req, res) => {
    const departmentId = req.params.id;
    const { departmentname } = req.body;
    const sql = "UPDATE departments SET departmentname=? WHERE departmentId=?";
    db.query(sql, [departmentname, departmentId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to update department" });
        } else {
            res.status(200).json({ message: "Department updated successfully" });
        }
    });
});
app.delete('/departments/:id', checkRole("hr"), (req, res) => {
    const departmentId = req.params.id;
    const sql = "DELETE FROM departments WHERE departmentId=?";
    db.query(sql, [departmentId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to delete department" });
        } else {
            res.status(200).json({ message: "Department deleted successfully" });
        }
    });
});
app.post('/leave', checkRole("hr"), (req, res) => {
    const { leavecode, staffId, departmentId, leaveperiod, date_issues } = req.body;
    const sql = "INSERT INTO `leave`(leavecode, staffId, departmentId, leaveperiod, date_issues) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [leavecode, staffId, departmentId, leaveperiod, date_issues], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to apply for leave" });
        } else {
            res.status(201).json({ message: "Leave applied successfully" });
        }
    });
});
app.put('/leave/:id', checkRole("hr"), (req, res) => {
    const leaveId = req.params.id;
    const { leavecode, staffId, departmentId, leaveperiod, date_issues } = req.body;
    const sql = "UPDATE `leave` SET leavecode=?, staffId=?, departmentId=?, leaveperiod=?, date_issues=? WHERE leaveId=?";
    db.query(sql, [leavecode, staffId, departmentId, leaveperiod, date_issues, leaveId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to update leave" });
        } else {
            res.status(200).json({ message: "Leave updated successfully" });
        }
    });
});
app.delete('/leave/:id', checkRole("hr"), (req, res) => {
    const leaveId = req.params.id;
    const sql = "DELETE FROM `leave` WHERE leaveId=?";
    db.query(sql, [leaveId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to delete leave" });
        } else {
            res.status(200).json({ message: "Leave deleted successfully" });
        }
    });
});
app.get('/leave', (req, res) => {
    const sql = `SELECT l.leaveId, l.leavecode, l.staffId, l.departmentId, l.leaveperiod, l.date_issues,
        CONCAT(IFNULL(s.stafffirstname, ''), ' ', IFNULL(s.stafflastname, '')) AS staffName,
        d.departmentname AS departmentName
        FROM \`leave\` l
        LEFT JOIN staffs s ON l.staffId = s.staffId
        LEFT JOIN departments d ON l.departmentId = d.departmentId`;
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to fetch leave records" });
        } else {
            res.status(200).json({ data: result });
        }
    });
});
app.post('/adverts', checkRole("hr"), (req, res) => {
    const { advertId, advert_title,advert_description,advert_type,valid_until,post_date,status } = req.body;
const sql="INSERT INTO adverts(advertId, advert_title, advert_description, advert_type, valid_until, post_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [advertId, advert_title, advert_description, advert_type, valid_until, post_date, status], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to create advert" });
        } else {
            res.status(201).json({ message: "Advert created successfully" });
        }
    });
});
app.get('/adverts', (req, res) => {
    const sql = "SELECT * FROM adverts";
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to fetch adverts" });
        } else {
            res.status(200).json(result);
        }
    });
});
app.delete('/adverts/:id', checkRole("hr"), (req, res) => {
    const advertId = req.params.id;
    const sql = "DELETE FROM adverts WHERE advertId=?";
    db.query(sql, [advertId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to delete advert" });
        } else {
            res.status(200).json({ message: "Advert deleted successfully" });
        }
    });
});

app.post('/jobposts', checkRole("hr"), (req, res) => {
    const { jobId, job_title, job_description, department, require_qualification, experience, post_date, deadline, status } = req.body;
    const sql = "INSERT INTO jobposts(jobId, job_title, job_description, department, require_qualification, experience, post_date, deadline, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
    db.query(sql, [jobId, job_title, job_description, department, require_qualification, experience, post_date, deadline, status], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to create job post" });
        } else {
            res.status(201).json({ message: "Job post created successfully" });
        }
    });
});
app.get('/jobposts', (req, res) => {
    const sql = "SELECT * FROM jobposts";
    db.query(sql, (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to fetch job posts" });
        } else {
            res.status(200).json(result);
        }
    });
});
app.put('/jobposts/:id', checkRole("hr"), (req, res) => {
    const jobId = req.params.id;
    const { job_title, job_description, department, require_qualification,experience ,post_date,deadline,status } = req.body;
    const sql = "UPDATE jobposts SET job_title=?, job_description=?, department=?, require_qualification=?, experience=?, post_date=?, deadline=?, status=? WHERE jobId=?";
    db.query(sql, [job_title, job_description, department, require_qualification, experience ,post_date,deadline,status, jobId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to update job post" });
        } else {
            res.status(200).json({ message: "Job post updated successfully" });
        }
    });
});
app.delete('/jobposts/:id', checkRole("hr"), (req, res) => {
    const jobId = req.params.id;
    const sql = "DELETE FROM jobposts WHERE jobId=?";
    db.query(sql, [jobId], (err, result) => {
        if (err) {
            console.log(err);
            res.status(500).json({ error: "Failed to delete job post" });
        } else {
            res.status(200).json({ message: "Job post deleted successfully" });
        }
    });
});

app.listen(4000, () => {
    console.log('Server running on port 4000');
});
