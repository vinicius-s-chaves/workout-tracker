import "dotenv/config"
import express from "express"
import { indexRouter } from "./routes/indexRouter.js"

const app = express()
const PORT = process.env.PORT || 3333

app.use(express.json())

app.use("/api", indexRouter)

app.use((req, res, next) => {
    res.status(404).json({ message: "Route Not Found" })
})

app.use((err, req, res, next) => {
    console.log(err)
    res.status(500).json({ message: "Internal Server Error" })
})

app.listen(PORT, err => {
    if(err) {
        console.log(err)
        return
    }
    console.log(`Server running on https://localhost:${PORT}`)
})

export default app
