import dotenv from 'dotenv'
dotenv.config()
import express from "express";
import todoRoutes from './routes/todo.route.js'
import { connectDB } from "./config/db.js";



const app = express()

app.use(express.json())

app.use("/api/todos",todoRoutes)


// const __dirname = path.resolve()
// if(process.env.NODE_ENV === 'production'){
//     app.use(express.static(path.join(__dirname,'../client-side/dist')))
//     app.get('*',(req,res)=>{
//         res.sendFile(path.resolve(__dirname,'client-side','dist','index.html'))
//     })
// }

app.listen(5000, ()=>{
    connectDB()
    console.log("server started at http://localhost:5000")
})

