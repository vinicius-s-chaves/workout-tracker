import "dotenv/config"
import express from "express"

const app = express()
const PORT = process.env.PORT || 3333

app.use(express.json())

app.listen(PORT, err => {
    if(err) {
        console.log(err)
        return
    }
    console.log(`Server running on https://localhost:${PORT}`)
})
