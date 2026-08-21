require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");

const app = express();

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL missing in .env");
    process.exit(1);
}

if (!JWT_SECRET) {
    console.error("JWT_SECRET missing in .env");
    process.exit(1);
}

// ======================================================
// DATABASE
// ======================================================

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,

    // Online PostgreSQL providers often require SSL.
    ssl:
        process.env.NODE_ENV === "production"
            ? { rejectUnauthorized: false }
            : false
});

pool.on("error", (error) => {
    console.error("PostgreSQL error:", error);
});

// ======================================================
// EXPRESS
// ======================================================

app.use(
    cors({
        origin: true,
        credentials: true
    })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ======================================================
// HELPERS
// ======================================================

function createToken(payload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: "7d"
    });
}

async function query(text, params = []) {
    return pool.query(text, params);
}

async function logActivity(
    userId,
    userType,
    action,
    details = ""
) {
    try {
        await query(
            `
            INSERT INTO activity_logs
            (user_id, user_type, action, details)
            VALUES ($1, $2, $3, $4)
            `,
            [userId, userType, action, details]
        );
    } catch (error) {
        console.error("Activity log error:", error.message);
    }
}

// ======================================================
// AUTH MIDDLEWARE
// ======================================================

function authenticate(req, res, next) {

    const header = req.headers.authorization;

    if (!header) {
        return res.status(401).json({
            success: false,
            message: "Login token required"
        });
    }

    const parts = header.split(" ");

    if (parts.length !== 2 || parts[0] !== "Bearer") {
        return res.status(401).json({
            success: false,
            message: "Invalid authorization format"
        });
    }

    try {

        req.user = jwt.verify(
            parts[1],
            JWT_SECRET
        );

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again."
        });
    }
}

function studentOnly(req, res, next) {

    if (req.user.type !== "student") {
        return res.status(403).json({
            success: false,
            message: "Student access required"
        });
    }

    next();
}

function adminOnly(req, res, next) {

    if (req.user.type !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required"
        });
    }

    next();
}

// ======================================================
// HEALTH
// ======================================================

app.get("/", async (req, res) => {

    try {

        await query("SELECT 1");

        res.json({
            success: true,
            message: "Smart Campus Guardian API is running",
            database: "connected"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// ======================================================
// STUDENT REGISTER
// ======================================================

app.post("/api/student/register", async (req, res) => {

    try {

        const {
            student_id,
            name,
            email,
            phone,
            password,
            room_number,
            course,
            year,
            section,
            parent_name,
            parent_phone,
            address
        } = req.body;

        if (
            !student_id ||
            !name ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Student ID, name, email and password are required"
            });
        }

        const existing = await query(
            `
            SELECT id
            FROM students
            WHERE student_id = $1
               OR LOWER(email) = LOWER($2)
            `,
            [student_id, email]
        );

        if (existing.rows.length > 0) {

            return res.status(409).json({
                success: false,
                message:
                    "Student ID or email is already registered"
            });
        }

        const passwordHash = await bcrypt.hash(
            password,
            12
        );

        await query(
            `
            INSERT INTO students
            (
                student_id,
                name,
                email,
                phone,
                password_hash,
                room_number,
                course,
                year,
                section,
                parent_name,
                parent_phone,
                address
            )
            VALUES
            ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
            `,
            [
                student_id,
                name,
                email,
                phone || "",
                passwordHash,
                room_number || "",
                course || "",
                year || "",
                section || "",
                parent_name || "",
                parent_phone || "",
                address || ""
            ]
        );

        await logActivity(
            student_id,
            "student",
            "REGISTER",
            "New student registration"
        );

        res.status(201).json({
            success: true,
            message: "Registration successful",
            student_id
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
});

// ======================================================
// STUDENT LOGIN
// ======================================================

app.post("/api/student/login", async (req, res) => {

    try {

        const {
            student_id,
            password
        } = req.body;

        const result = await query(
            `
            SELECT *
            FROM students
            WHERE student_id = $1
            `,
            [student_id]
        );

        if (result.rows.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Student not found"
            });
        }

        const student = result.rows[0];

        const valid = await bcrypt.compare(
            password,
            student.password_hash
        );

        if (!valid) {

            return res.status(401).json({
                success: false,
                message: "Incorrect password"
            });
        }

        if (student.status !== "active") {

            return res.status(403).json({
                success: false,
                message: "Student account is inactive"
            });
        }

        const token = createToken({
            id: student.id,
            student_id: student.student_id,
            type: "student"
        });

        delete student.password_hash;

        await logActivity(
            student.student_id,
            "student",
            "LOGIN",
            "Student login"
        );

        res.json({
            success: true,
            message: "Login successful",
            token,
            student
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
});

// ======================================================
// ADMIN LOGIN
// ======================================================

app.post("/api/admin/login", async (req, res) => {

    try {

        const {
            admin_id,
            password
        } = req.body;

        const result = await query(
            `
            SELECT *
            FROM admins
            WHERE admin_id = $1
            `,
            [admin_id]
        );

        if (result.rows.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Admin not found"
            });
        }

        const admin = result.rows[0];

        const valid = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!valid) {

            return res.status(401).json({
                success: false,
                message: "Incorrect admin password"
            });
        }

        const token = createToken({
            id: admin.id,
            admin_id: admin.admin_id,
            type: "admin",
            role: admin.role
        });

        delete admin.password_hash;

        await logActivity(
            admin.admin_id,
            "admin",
            "LOGIN",
            "Admin login"
        );

        res.json({
            success: true,
            message: "Admin login successful",
            token,
            admin
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Admin login failed"
        });
    }
});

// ======================================================
// STUDENT PROFILE
// ======================================================

app.get(
    "/api/student/profile",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    id,
                    student_id,
                    name,
                    email,
                    phone,
                    room_number,
                    course,
                    year,
                    section,
                    parent_name,
                    parent_phone,
                    address,
                    profile_image,
                    status,
                    created_at,
                    updated_at
                FROM students
                WHERE student_id = $1
                `,
                [req.user.student_id]
            );

            if (result.rows.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Student profile not found"
                });
            }

            res.json({
                success: true,
                student: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load profile"
            });
        }
    }
);

// ======================================================
// UPDATE PROFILE
// ======================================================

app.put(
    "/api/student/profile",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                name,
                phone,
                room_number,
                course,
                year,
                section,
                parent_name,
                parent_phone,
                address,
                profile_image
            } = req.body;

            await query(
                `
                UPDATE students
                SET
                    name = COALESCE($1, name),
                    phone = COALESCE($2, phone),
                    room_number = COALESCE($3, room_number),
                    course = COALESCE($4, course),
                    year = COALESCE($5, year),
                    section = COALESCE($6, section),
                    parent_name = COALESCE($7, parent_name),
                    parent_phone = COALESCE($8, parent_phone),
                    address = COALESCE($9, address),
                    profile_image = COALESCE($10, profile_image),
                    updated_at = CURRENT_TIMESTAMP
                WHERE student_id = $11
                `,
                [
                    name,
                    phone,
                    room_number,
                    course,
                    year,
                    section,
                    parent_name,
                    parent_phone,
                    address,
                    profile_image,
                    req.user.student_id
                ]
            );

            res.json({
                success: true,
                message: "Profile updated"
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Profile update failed"
            });
        }
    }
);

// ======================================================
// COMPLAINT CREATE
// ======================================================

app.post(
    "/api/complaints",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                category,
                title,
                description,
                priority
            } = req.body;

            if (!category || !description) {

                return res.status(400).json({
                    success: false,
                    message:
                        "Category and description are required"
                });
            }

            const result = await query(
                `
                INSERT INTO complaints
                (
                    student_id,
                    category,
                    title,
                    description,
                    priority
                )
                VALUES ($1,$2,$3,$4,$5)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    category,
                    title || "",
                    description,
                    priority || "Normal"
                ]
            );

            res.status(201).json({
                success: true,
                message: "Complaint saved successfully",
                complaint: result.rows[0]
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Complaint could not be saved"
            });
        }
    }
);

// ======================================================
// MY COMPLAINTS
// ======================================================

app.get(
    "/api/complaints/my",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT *
                FROM complaints
                WHERE student_id = $1
                ORDER BY created_at DESC
                `,
                [req.user.student_id]
            );

            res.json({
                success: true,
                complaints: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load complaints"
            });
        }
    }
);

// ======================================================
// ADMIN - ALL COMPLAINTS
// ======================================================

app.get(
    "/api/admin/complaints",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    c.*,
                    s.name AS student_name,
                    s.email AS student_email,
                    s.phone AS student_phone,
                    s.room_number
                FROM complaints c
                JOIN students s
                  ON s.student_id = c.student_id
                ORDER BY c.created_at DESC
                `
            );

            res.json({
                success: true,
                count: result.rows.length,
                complaints: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load complaints"
            });
        }
    }
);

// ======================================================
// ADMIN UPDATE COMPLAINT
// ======================================================

app.put(
    "/api/admin/complaints/:id",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const {
                status,
                admin_response,
                assigned_to,
                priority
            } = req.body;

            const result = await query(
                `
                UPDATE complaints
                SET
                    status = COALESCE($1,status),
                    admin_response = COALESCE($2,admin_response),
                    assigned_to = COALESCE($3,assigned_to),
                    priority = COALESCE($4,priority),
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $5
                RETURNING *
                `,
                [
                    status,
                    admin_response,
                    assigned_to,
                    priority,
                    req.params.id
                ]
            );

            if (result.rows.length === 0) {

                return res.status(404).json({
                    success: false,
                    message: "Complaint not found"
                });
            }

            const complaint = result.rows[0];

            await query(
                `
                INSERT INTO notifications
                (student_id,title,message,type)
                VALUES ($1,$2,$3,$4)
                `,
                [
                    complaint.student_id,
                    "Complaint Updated",
                    `Complaint #${complaint.id} status: ${complaint.status}`,
                    "Complaint"
                ]
            );

            res.json({
                success: true,
                complaint
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Complaint update failed"
            });
        }
    }
);

// ======================================================
// ATTENDANCE - ADMIN SAVE
// ======================================================

app.post(
    "/api/admin/attendance",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const {
                student_id,
                subject,
                attendance_date,
                status
            } = req.body;

            const result = await query(
                `
                INSERT INTO attendance
                (
                    student_id,
                    subject,
                    attendance_date,
                    status,
                    marked_by
                )
                VALUES ($1,$2,$3,$4,$5)
                ON CONFLICT
                (
                    student_id,
                    subject,
                    attendance_date
                )
                DO UPDATE SET
                    status = EXCLUDED.status,
                    marked_by = EXCLUDED.marked_by
                RETURNING *
                `,
                [
                    student_id,
                    subject,
                    attendance_date,
                    status,
                    req.user.admin_id
                ]
            );

            res.json({
                success: true,
                attendance: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Attendance save failed"
            });
        }
    }
);

// ======================================================
// MY ATTENDANCE
// ======================================================

app.get(
    "/api/student/attendance",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT *
                FROM attendance
                WHERE student_id = $1
                ORDER BY attendance_date DESC
                `,
                [req.user.student_id]
            );

            res.json({
                success: true,
                attendance: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load attendance"
            });
        }
    }
);

// ======================================================
// SOS
// ======================================================

app.post(
    "/api/sos",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                emergency_type,
                message,
                latitude,
                longitude
            } = req.body;

            const result = await query(
                `
                INSERT INTO sos_alerts
                (
                    student_id,
                    emergency_type,
                    message,
                    latitude,
                    longitude
                )
                VALUES ($1,$2,$3,$4,$5)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    emergency_type || "Emergency",
                    message || "",
                    latitude || "",
                    longitude || ""
                ]
            );

            res.status(201).json({
                success: true,
                message: "SOS alert saved",
                alert: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "SOS failed"
            });
        }
    }
);

// ======================================================
// ADMIN SOS
// ======================================================

app.get(
    "/api/admin/sos",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    a.*,
                    s.name AS student_name,
                    s.phone,
                    s.room_number
                FROM sos_alerts a
                JOIN students s
                  ON s.student_id = a.student_id
                ORDER BY a.created_at DESC
                `
            );

            res.json({
                success: true,
                alerts: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load SOS alerts"
            });
        }
    }
);

// ======================================================
// RESOLVE SOS
// ======================================================

app.put(
    "/api/admin/sos/:id",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                UPDATE sos_alerts
                SET
                    status = 'Resolved',
                    resolved_by = $1,
                    resolved_at = CURRENT_TIMESTAMP
                WHERE id = $2
                RETURNING *
                `,
                [
                    req.user.admin_id,
                    req.params.id
                ]
            );

            res.json({
                success: true,
                alert: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "SOS update failed"
            });
        }
    }
);

// ======================================================
// LOST & FOUND CREATE
// ======================================================

app.post(
    "/api/lost-found",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                item_type,
                item_name,
                description,
                location,
                contact,
                image
            } = req.body;

            const result = await query(
                `
                INSERT INTO lost_found
                (
                    student_id,
                    item_type,
                    item_name,
                    description,
                    location,
                    contact,
                    image
                )
                VALUES ($1,$2,$3,$4,$5,$6,$7)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    item_type,
                    item_name,
                    description || "",
                    location || "",
                    contact || "",
                    image || ""
                ]
            );

            res.status(201).json({
                success: true,
                item: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Lost & Found save failed"
            });
        }
    }
);

// ======================================================
// LOST & FOUND LIST
// ======================================================

app.get(
    "/api/lost-found",
    authenticate,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    lf.*,
                    s.name AS student_name
                FROM lost_found lf
                JOIN students s
                  ON s.student_id = lf.student_id
                ORDER BY lf.created_at DESC
                `
            );

            res.json({
                success: true,
                items: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load Lost & Found"
            });
        }
    }
);

// ======================================================
// FEEDBACK
// ======================================================

app.post(
    "/api/feedback",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                category,
                rating,
                message
            } = req.body;

            const result = await query(
                `
                INSERT INTO feedback
                (
                    student_id,
                    category,
                    rating,
                    message
                )
                VALUES ($1,$2,$3,$4)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    category || "General",
                    rating,
                    message
                ]
            );

            res.status(201).json({
                success: true,
                feedback: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Feedback save failed"
            });
        }
    }
);

// ======================================================
// ADMIN FEEDBACK
// ======================================================

app.get(
    "/api/admin/feedback",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    f.*,
                    s.name AS student_name,
                    s.room_number
                FROM feedback f
                JOIN students s
                  ON s.student_id = f.student_id
                ORDER BY f.created_at DESC
                `
            );

            res.json({
                success: true,
                feedback: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load feedback"
            });
        }
    }
);

// ======================================================
// LEAVE CREATE
// ======================================================

app.post(
    "/api/leave",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                from_date,
                to_date,
                reason
            } = req.body;

            const result = await query(
                `
                INSERT INTO leave_requests
                (
                    student_id,
                    from_date,
                    to_date,
                    reason
                )
                VALUES ($1,$2,$3,$4)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    from_date,
                    to_date,
                    reason
                ]
            );

            res.status(201).json({
                success: true,
                request: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Leave request failed"
            });
        }
    }
);

// ======================================================
// MY LEAVE
// ======================================================

app.get(
    "/api/leave/my",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT *
                FROM leave_requests
                WHERE student_id = $1
                ORDER BY created_at DESC
                `,
                [req.user.student_id]
            );

            res.json({
                success: true,
                requests: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load leave requests"
            });
        }
    }
);

// ======================================================
// ADMIN LEAVE
// ======================================================

app.get(
    "/api/admin/leave",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    l.*,
                    s.name AS student_name,
                    s.room_number
                FROM leave_requests l
                JOIN students s
                  ON s.student_id = l.student_id
                ORDER BY l.created_at DESC
                `
            );

            res.json({
                success: true,
                requests: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load leave requests"
            });
        }
    }
);

// ======================================================
// ADMIN UPDATE LEAVE
// ======================================================

app.put(
    "/api/admin/leave/:id",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const {
                status,
                admin_response
            } = req.body;

            const result = await query(
                `
                UPDATE leave_requests
                SET
                    status = $1,
                    admin_response = $2,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $3
                RETURNING *
                `,
                [
                    status,
                    admin_response || "",
                    req.params.id
                ]
            );

            if (result.rows.length > 0) {

                const request = result.rows[0];

                await query(
                    `
                    INSERT INTO notifications
                    (student_id,title,message,type)
                    VALUES ($1,$2,$3,$4)
                    `,
                    [
                        request.student_id,
                        "Leave Request Updated",
                        `Your leave request is ${request.status}`,
                        "Leave"
                    ]
                );
            }

            res.json({
                success: true,
                request: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Leave update failed"
            });
        }
    }
);

// ======================================================
// NOTIFICATIONS
// ======================================================

app.get(
    "/api/notifications",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT *
                FROM notifications
                WHERE student_id = $1
                   OR student_id IS NULL
                ORDER BY created_at DESC
                `,
                [req.user.student_id]
            );

            res.json({
                success: true,
                notifications: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load notifications"
            });
        }
    }
);

// ======================================================
// READ NOTIFICATION
// ======================================================

app.put(
    "/api/notifications/:id/read",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            await query(
                `
                UPDATE notifications
                SET is_read = TRUE
                WHERE id = $1
                  AND student_id = $2
                `,
                [
                    req.params.id,
                    req.user.student_id
                ]
            );

            res.json({
                success: true,
                message: "Notification read"
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Notification update failed"
            });
        }
    }
);

// ======================================================
// ANNOUNCEMENTS
// ======================================================

app.get(
    "/api/announcements",
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT *
                FROM announcements
                ORDER BY created_at DESC
                `
            );

            res.json({
                success: true,
                announcements: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load announcements"
            });
        }
    }
);

app.post(
    "/api/admin/announcements",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const {
                title,
                message,
                category
            } = req.body;

            const result = await query(
                `
                INSERT INTO announcements
                (
                    title,
                    message,
                    category,
                    created_by
                )
                VALUES ($1,$2,$3,$4)
                RETURNING *
                `,
                [
                    title,
                    message,
                    category || "General",
                    req.user.admin_id
                ]
            );

            res.status(201).json({
                success: true,
                announcement: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Announcement creation failed"
            });
        }
    }
);

// ======================================================
// VISITORS
// ======================================================

app.post(
    "/api/visitors",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                visitor_name,
                visitor_phone,
                purpose,
                visit_date,
                in_time
            } = req.body;

            const result = await query(
                `
                INSERT INTO visitors
                (
                    student_id,
                    visitor_name,
                    visitor_phone,
                    purpose,
                    visit_date,
                    in_time
                )
                VALUES ($1,$2,$3,$4,$5,$6)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    visitor_name,
                    visitor_phone || "",
                    purpose || "",
                    visit_date || null,
                    in_time || null
                ]
            );

            res.status(201).json({
                success: true,
                visitor: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Visitor save failed"
            });
        }
    }
);

// ======================================================
// MAINTENANCE
// ======================================================

app.post(
    "/api/maintenance",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                issue_type,
                description,
                priority
            } = req.body;

            const student = await query(
                `
                SELECT room_number
                FROM students
                WHERE student_id = $1
                `,
                [req.user.student_id]
            );

            const room =
                student.rows.length > 0
                    ? student.rows[0].room_number
                    : "";

            const result = await query(
                `
                INSERT INTO maintenance
                (
                    student_id,
                    room_number,
                    issue_type,
                    description,
                    priority
                )
                VALUES ($1,$2,$3,$4,$5)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    room,
                    issue_type,
                    description,
                    priority || "Normal"
                ]
            );

            res.status(201).json({
                success: true,
                maintenance: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Maintenance request failed"
            });
        }
    }
);

// ======================================================
// MESS FEEDBACK
// ======================================================

app.post(
    "/api/mess-feedback",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                meal_type,
                rating,
                comment
            } = req.body;

            const result = await query(
                `
                INSERT INTO mess_feedback
                (
                    student_id,
                    meal_type,
                    rating,
                    comment
                )
                VALUES ($1,$2,$3,$4)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    meal_type || "",
                    rating,
                    comment || ""
                ]
            );

            res.status(201).json({
                success: true,
                feedback: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Mess feedback failed"
            });
        }
    }
);

// ======================================================
// TRANSPORT
// ======================================================

app.post(
    "/api/transport",
    authenticate,
    studentOnly,
    async (req, res) => {

        try {

            const {
                route,
                pickup_point,
                request_type,
                message
            } = req.body;

            const result = await query(
                `
                INSERT INTO transport_requests
                (
                    student_id,
                    route,
                    pickup_point,
                    request_type,
                    message
                )
                VALUES ($1,$2,$3,$4,$5)
                RETURNING *
                `,
                [
                    req.user.student_id,
                    route || "",
                    pickup_point || "",
                    request_type || "",
                    message || ""
                ]
            );

            res.status(201).json({
                success: true,
                request: result.rows[0]
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Transport request failed"
            });
        }
    }
);

// ======================================================
// ADMIN - ALL STUDENTS
// ======================================================

app.get(
    "/api/admin/students",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const result = await query(
                `
                SELECT
                    id,
                    student_id,
                    name,
                    email,
                    phone,
                    room_number,
                    course,
                    year,
                    section,
                    parent_name,
                    parent_phone,
                    address,
                    status,
                    created_at
                FROM students
                ORDER BY created_at DESC
                `
            );

            res.json({
                success: true,
                count: result.rows.length,
                students: result.rows
            });

        } catch (error) {

            res.status(500).json({
                success: false,
                message: "Could not load students"
            });
        }
    }
);

// ======================================================
// ADMIN - DASHBOARD
// ======================================================

app.get(
    "/api/admin/dashboard",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const [
                students,
                complaints,
                pendingComplaints,
                resolvedComplaints,
                sos,
                leaves,
                maintenance,
                feedback,
                lostFound
            ] = await Promise.all([

                query("SELECT COUNT(*) FROM students"),

                query("SELECT COUNT(*) FROM complaints"),

                query(
                    `SELECT COUNT(*)
                     FROM complaints
                     WHERE status = 'Pending'`
                ),

                query(
                    `SELECT COUNT(*)
                     FROM complaints
                     WHERE status = 'Resolved'`
                ),

                query(
                    `SELECT COUNT(*)
                     FROM sos_alerts
                     WHERE status = 'Active'`
                ),

                query(
                    `SELECT COUNT(*)
                     FROM leave_requests
                     WHERE status = 'Pending'`
                ),

                query(
                    `SELECT COUNT(*)
                     FROM maintenance
                     WHERE status = 'Pending'`
                ),

                query("SELECT COUNT(*) FROM feedback"),

                query("SELECT COUNT(*) FROM lost_found")
            ]);

            res.json({
                success: true,
                dashboard: {
                    students:
                        Number(students.rows[0].count),

                    complaints:
                        Number(complaints.rows[0].count),

                    pendingComplaints:
                        Number(pendingComplaints.rows[0].count),

                    resolvedComplaints:
                        Number(resolvedComplaints.rows[0].count),

                    activeSOS:
                        Number(sos.rows[0].count),

                    pendingLeaves:
                        Number(leaves.rows[0].count),

                    pendingMaintenance:
                        Number(maintenance.rows[0].count),

                    feedback:
                        Number(feedback.rows[0].count),

                    lostFound:
                        Number(lostFound.rows[0].count)
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Dashboard loading failed"
            });
        }
    }
);

// ======================================================
// ADMIN - ALL DATA
// ======================================================

app.get(
    "/api/admin/all-data",
    authenticate,
    adminOnly,
    async (req, res) => {

        try {

            const [
                students,
                complaints,
                attendance,
                sos,
                lostFound,
                feedback,
                leaves,
                notifications,
                announcements,
                visitors,
                maintenance,
                messFeedback,
                transport
            ] = await Promise.all([

                query("SELECT * FROM students ORDER BY created_at DESC"),

                query(`
                    SELECT c.*, s.name AS student_name,
                           s.room_number
                    FROM complaints c
                    JOIN students s
                    ON s.student_id = c.student_id
                    ORDER BY c.created_at DESC
                `),

                query(`
                    SELECT *
                    FROM attendance
                    ORDER BY attendance_date DESC
                `),

                query(`
                    SELECT a.*, s.name AS student_name,
                           s.room_number, s.phone
                    FROM sos_alerts a
                    JOIN students s
                    ON s.student_id = a.student_id
                    ORDER BY a.created_at DESC
                `),

                query(`
                    SELECT lf.*, s.name AS student_name
                    FROM lost_found lf
                    JOIN students s
                    ON s.student_id = lf.student_id
                    ORDER BY lf.created_at DESC
                `),

                query(`
                    SELECT f.*, s.name AS student_name
                    FROM feedback f
                    JOIN students s
                    ON s.student_id = f.student_id
                    ORDER BY f.created_at DESC
                `),

                query(`
                    SELECT l.*, s.name AS student_name,
                           s.room_number
                    FROM leave_requests l
                    JOIN students s
                    ON s.student_id = l.student_id
                    ORDER BY l.created_at DESC
                `),

                query(`
                    SELECT *
                    FROM notifications
                    ORDER BY created_at DESC
                `),

                query(`
                    SELECT *
                    FROM announcements
                    ORDER BY created_at DESC
                `),

                query(`
                    SELECT v.*, s.name AS student_name
                    FROM visitors v
                    JOIN students s
                    ON s.student_id = v.student_id
                    ORDER BY v.created_at DESC
                `),

                query(`
                    SELECT m.*, s.name AS student_name
                    FROM maintenance m
                    JOIN students s
                    ON s.student_id = m.student_id
                    ORDER BY m.created_at DESC
                `),

                query(`
                    SELECT mf.*, s.name AS student_name
                    FROM mess_feedback mf
                    JOIN students s
                    ON s.student_id = mf.student_id
                    ORDER BY mf.created_at DESC
                `),

                query(`
                    SELECT tr.*, s.name AS student_name
                    FROM transport_requests tr
                    JOIN students s
                    ON s.student_id = tr.student_id
                    ORDER BY tr.created_at DESC
                `)
            ]);

            res.json({
                success: true,
                data: {
                    students: students.rows,
                    complaints: complaints.rows,
                    attendance: attendance.rows,
                    sos: sos.rows,
                    lostFound: lostFound.rows,
                    feedback: feedback.rows,
                    leaves: leaves.rows,
                    notifications: notifications.rows,
                    announcements: announcements.rows,
                    visitors: visitors.rows,
                    maintenance: maintenance.rows,
                    messFeedback: messFeedback.rows,
                    transport: transport.rows
                }
            });

        } catch (error) {

            console.error(error);

            res.status(500).json({
                success: false,
                message: "Could not load complete data"
            });
        }
    }
);

// ======================================================
// CREATE FIRST ADMIN
// ======================================================

app.post("/api/setup/create-admin", async (req, res) => {

    try {

        const {
            admin_id,
            name,
            email,
            password
        } = req.body;

        if (
            !admin_id ||
            !name ||
            !email ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All admin fields are required"
            });
        }

        const existing = await query(
            `
            SELECT id
            FROM admins
            WHERE admin_id = $1
               OR LOWER(email) = LOWER($2)
            `,
            [admin_id, email]
        );

        if (existing.rows.length > 0) {

            return res.status(409).json({
                success: false,
                message: "Admin already exists"
            });
        }

        const passwordHash =
            await bcrypt.hash(password, 12);

        await query(
            `
            INSERT INTO admins
            (
                admin_id,
                name,
                email,
                password_hash
            )
            VALUES ($1,$2,$3,$4)
            `,
            [
                admin_id,
                name,
                email,
                passwordHash
            ]
        );

        res.status(201).json({
            success: true,
            message: "Admin created successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Admin creation failed"
        });
    }
});

// ======================================================
// 404
// ======================================================

app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "API not found",
        path: req.originalUrl
    });

});

// ======================================================
// START
// ======================================================

async function startServer() {

    try {

        await query("SELECT NOW()");

        console.log("PostgreSQL connected");

        app.listen(PORT, "0.0.0.0", () => {

            console.log("");
            console.log("======================================");
            console.log(" SMART CAMPUS GUARDIAN BACKEND");
            console.log("======================================");
            console.log(
                `Server: http://localhost:${PORT}`
            );
            console.log("Database: PostgreSQL");
            console.log("======================================");
            console.log("");

        });

    } catch (error) {

        console.error(
            "Unable to connect to PostgreSQL:",
            error.message
        );

        process.exit(1);
    }
}

startServer();