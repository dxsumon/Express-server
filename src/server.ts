// import express, { Request, Response } from 'express';
// //* এটা ব্যবহার হয় PostgreSQL ডেটাবেজের সাথে কানেকশন করার জন্য।
// * এখানে PG থেকে Pool টা Import করে নিয়েছি!
// import {Pool} from "pg";

// //* 👉 এখানে express() কল করে আমরা আমাদের server application তৈরি করছি।
// //* app এখন পুরো সার্ভারের মেইন অবজেক্ট।
// const app = express()

// /**
// *? app.use(express.json());
// ** এটা খুব গুরুত্বপূর্ণ লাইন ✅
// ** এটা একটি middleware
// ** এর কাজ হলো:
// ** 👉 client থেকে JSON ডেটা এলে সেটাকে parse করে req.body তে বসানো
// ** এটা না দিলে req.body = undefined থাকবে*/
// // Parser
// app.use(express.json());

/**
 ** ✅ এই লাইনে pg থেকে Pool ব্যবহার করে PostgreSQL ডেটাবেজের সাথে Server-এর connection তৈরি করা হয়েছে, যাতে Server থেকে database-এ data read/write করা যায়।
 */
// const pool = new Pool({connectionString:`postgresql://neondb_owner:npg_vj2xQK6Zqhns@ep-twilight-violet-ah35gmai-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`})

// /**
// ** 👉 এটা একটি GET API route
// ** "/" = homepage route
// ** req = client থেকে আসা request
// ** res = Server থেকে পাঠানো response
// ** মানে:
// ** কেউ যদি browser-এ http://localhost:4000/ হিট করে — এই ফাংশন রান হবে।
// ** 👉 এখানে server থেকে client-কে "Hello World" পাঠানো হচ্ছে। Browser-এ এই লেখা দেখা যাবে।
//  */
// app.get('/', (req: Request, res:Response) => {
//   res.send('Hello World');
// })

// /**
// ** 👉 এটা একটি POST API route
// ** একই / path
// ** কিন্তু এটা POST request ধরবে
// ** সাধারণত POST দিয়ে আমরা ডেটা পাঠাই server-এ
// */
// app.post('/',(req:Request,res:Response)=>{
//     /**
//      **👉 client যেই JSON ডেটা পাঠাবে,
//      **👉 সেটা এখানে terminal-এ প্রিন্ট হবে
//      */
//     console.log(req.body);

/**
 ** Client থেকে Data টা Req এর মাধ্যমে নিয়ে সেটাকে Json এ Convert করে Terminal e show করিয়েছি
 ** তারপর আমরা Server theke Response পাঠিয়েছি "Status(200)" এবং একটা Json পাঠিয়েছি যাতে Frontend বুঝতে পারে যে Client এর Request টি Sucess হয়েছে।
 */
//     res.status(200).json({
//         sucess: true,
//         api: "working",
//     });
// })

/**
** 👉 এখানে server port 4000-এ চালু হচ্ছে
** এই port দিয়েই browser বা postman request পাঠাবে।
*/
// app.listen(4000,()=>{
//     console.log(`Server is on 4000`)
// })

import express, { Request, Response } from "express";
// import { Pool } from "pg";
import {Pool} from "pg";
import dotenv from "dotenv";
import path from "path";


dotenv.config({ path: path.join(process.cwd(), ".env") });

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }))
// console.log(app);

// * connecting express server with PostGreSql Database;
const pool = new Pool({ connectionString: `${process.env.CONNECTION_STR}` })

//? After connection the postSql pool with the express server....We create a User table with postGreSQL Queries in NeonDB
const initDB = async () => {
    try {
        await pool.query(`
        CREATE TABLE IF NOT EXISTS usersDetails(
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        phoneNumber VARCHAR(11),
        age INT,
        address TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
        )
        `)
        console.log("Users Tables is created")
    } catch (err) {
        if (err instanceof Error) {
            console.error("DB Error", err.message);
        }
        else {
            console.log("Error show", err);
        }
    }

    //? Todo Database.
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS todo_list(
                id SERIAL PRIMARY KEY,
                user_id INT REFERENCES usersDetails(id) ON DELETE CASCADE,
                title VARCHAR(100) NOT NULL,
                description TEXT,
                completed BOOLEAN DEFAULT false,
                due_date DATE,
                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            )
            `)
        console.log("Todo_List Tables is created")
    } catch (err) {
        if (err instanceof Error) {
            console.error("DB error :", err.message);
        }
        else {
            console.error("Error: ", err);
        }
    }
}
// run the database query and create userstable and todolist table;
initDB();

//* After hitting localhost:4000 this rout execute;
app.get("/", (req: Request, res: Response) => {


    try {
        console.log("Users hit the rout");

        res.status(200).json({
            sucess: true,
            message: "api fetch successfully"
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "api not fetch",
        })
    }
})
//? Get single user from Database;
app.get("/users/:id", async (req: Request, res: Response) => {
    // console.log(req.params.id);
    try {
        const result = await pool.query(`
            SELECT * FROM usersDetails WHERE id = $1
            `, [req.params.id]);

        console.log(result.rows);
        if (result.rows.length === 0) {
            res.status(404).json({
                userFound: false,
                message: "User not found",
            })
        }
        else {
            res.status(200).json({
                userFound: true,
                message: "User fetch successfully",
                data: result.rows[0],
            })
        }
        console.log("User found: ");
    } catch (err: any) {
        res.status(404).json({
            userFound: false,
            message: err.message
        })
    }
})
//? Get all users from database 
app.get("/users", ((req: Request, res: Response) => {
    // console.log(req.params.id);
    const getUsersData = async () => {
        try {
            const result = await pool.query(`
            SELECT * FROM usersDetails
            `);

            res.status(200).json({
                users: {
                    data: result.rows,
                }
            })
        } catch (err: any) {
            res.status(500).json({
                users: false,
                message: err.message
            })
        }
    }
    getUsersData();
}))
//* set name email in database after take client request;
app.post("/users", (req: Request, res: Response) => {

    const { name, email } = req.body;
    const insertedData = async () => {
        try {
            const result = await pool.query(`
                INSERT INTO usersDetails(name, email) VALUES($1, $2) RETURNING *
                `, [name, email]);

            res.status(200).json({
                isLogIn: true,
                authentiCation: {
                    success: true
                },
                message: "Users Data insert successfully",
                data: result.rows[0]
            })
            console.log("Data insert successfuly", result.rows[0]);
        } catch (err: any) {
            res.status(500).json({
                isLogIn: false,
                authentiCation: {
                    success: false
                },
                message: err.message
            })
            console.log("There is problem")
        }
    }
    insertedData();
})

// Update users name email routh;
app.put('/users/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const { name, email } = req.body;

    if (!name || !email) {
        res.status(404).json({
            success: false,
            message: "Name and email must be required",
            data: null,
        })
        console.log("Name and email mustbe required")
        return;
    }
    try {
        const result = await pool.query(`
            UPDATE usersDetails SET name=$1, email=$2 WHERE id=$3 RETURNING *
            `, [name, email, id]);

        if (result.rows.length === 0) {
            res.status(404).json({
                success: false,
                message: "User not found",
                data: null,
            })
            console.log(`${id} number users not found`)
            return;
        }
        res.status(200).json({
            success: true,
            message: "User update successfully",
            data: result.rows[0],
        })
        console.log(result.rows[0]);
        // console.log(result.rowCount);
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Server error",
            data: null,
        })
        console.log("Error", error.message);
    }
})

// Delete user from userdetails table;
app.delete('/users/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    try {
        const result = await pool.query(`
            DELETE FROM usersDetails WHERE id=$1 RETURNING *
            `, [id]);

        if (result.rows.length === 0) {
            res.status(404).json({
                success: false,
                message: "User not found",
                data: null,
            })
            console.log(`${id} number users not found`)
            return;
        }
        res.status(200).json({
            success: true,
            message: "User delete successfully",
            data: null,
        })
        console.log(result.rows[0]);
        console.log(`Username: ${result.rows[0].name} was deleted sucessfully`);
        // console.log(result.rowCount);
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: "Server error",
            data: null,
        })
        console.log("Error", error.message);
    }
})

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log("Server is running.....")
})

// function async(arg0: (req: Request, res: Response) => void): import("express-serve-static-core").RequestHandler<{ id: string; }, any, any, import("qs").ParsedQs, Record<string, any>> {
//     throw new Error("Function not implemented.");
// }
