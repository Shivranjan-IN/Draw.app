import express from 'express';
import Jwt from "jsonwebtoken";

import { JWT_SECRIT } from '@repo/backend-common/config';
import { middleware } from './middleware';

import { prismaClient } from '@repo/db/client'

import { CreateRoomSchema, CreateUserSchema, SigninSchema } from '@repo/common/types';

import cors from "cors"
const app = express();
app.use(express.json());
app.use(cors());
app.post("/signup", async (req, res) => {

    const parseData = CreateUserSchema.safeParse(req.body);
    if (!parseData.success) {
        console.log(parseData.error);
        res.json({
            message: "Incorrect Input"
        })
        return
    }
    try {
        const user = await prismaClient.user.create({

            data: {
                email: parseData.data.username,
                password: parseData.data.password,
                name: parseData.data.name,
                photo: parseData.data.photo ?? ""
            }

        })
        res.json({
            userId: user.id
        })
    }
    catch (e) {
        console.log(e);
        res.json({
            message: "Incorrect Input user is already exist"
        })
        return

    }



})

app.post("/signin", async (req, res) => {

    const parseData = SigninSchema.safeParse(req.body);
    if (!parseData.success) {
        console.log(parseData.error);
        res.json({
            message: "Incorrect Input"
        })
        return
    }

    const user = await prismaClient.user.findFirst({
        where: {
            email: parseData.data.username,
            password: parseData.data.password
        }
    })
    if (!user) {
        res.status(403).json({
            message: "Not Authorized plz create the account"
        })
        return
    }
    const token = Jwt.sign({
        userId: user?.id
    }, JWT_SECRIT);

    res.json(
        {
            token
        }

    )

})


app.post("/room", middleware, async (req, res) => {
    //db call
    const parseData = CreateRoomSchema.safeParse(req.body);
    if (!parseData.success) {
        res.json({
            message: "Incorrect Input"
        })
        return
    }
    //@ts-ignore
    const userId = req.userId;
    try {
        const room = await prismaClient.room.create({
            data: {
                Slug: parseData.data.name,
                adminId: userId
            }

        })


        res.json({
            roomId: room.id

        })
    }
    catch (e) {
        console.log(e);
        res.json({
            message: "Incorrect Input room is already exist"
        })
        return
    }

})


app.get("/chat/:roomId", async (req, res) => {
    try {
        const roomId = Number(req.params.roomId);
        console.log(req.params.roomId);
        const messages = await prismaClient.chat.findMany({
            where: {
                roomId: roomId
            },
            orderBy: {
                id: "desc"
            },
            take: 1000
        });

        res.json({
            messages
        })
    } catch(e) {
        console.log(e);
        res.json({
            messages: []
        })
    }
    
})

app.get("/chat/:Slug", middleware, async (req, res) => {
    const Slug =req.params.Slug;
    const room = await prismaClient.room.findMany({
        where: {
            Slug
        },
        
    })
    res.json(room)
})
app.listen(3001)