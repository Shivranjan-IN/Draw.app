
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRIT } from "@repo/backend-common/config";

export function middleware(req: Request, res: Response, next: NextFunction) {
 
    const token= req.headers.authorization??"";
   
    const decoded = jwt.verify(token, JWT_SECRIT);
   
    if (decoded){
        //@ts-ignore
req.userId = decoded.userId;

 next()
    }
 


    else{
        return res.status(403).json({
            message: "Unauthorized"
        })
    }


  

}