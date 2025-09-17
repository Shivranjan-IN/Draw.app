import { WebSocket, WebSocketServer } from "ws";
import jwt, { JwtPayload } from "jsonwebtoken"
import { JWT_SECRIT } from "@repo/backend-common/config";
import { prismaClient } from "@repo/db/client";


const wss = new WebSocketServer({port:8000});
interface user{
    ws: WebSocket,
    rooms: string[], 
    userId:string

}
const users :user[] = [];


function checkUser(token: string): string | null {
   try {
    const decoded = jwt.verify(token , JWT_SECRIT)
if(typeof decoded === 'string'){
    return null
}

if(!decoded||!(decoded as JwtPayload).userId){
    
    return  null;
}
return decoded.userId
}

  
   catch (error) {
  return null
   }    
 }
 
 
wss.on('connection' , function connection(ws , request){
const url= request.url;
if(!url){
    return
}

const queryParams = new URLSearchParams(url.split('?')[1]);
const token= queryParams.get('token') ||"";
const userId= checkUser(token);
if(!userId){
    ws.close();
    return
}
users.push({
    ws,
    rooms: [] , // Add this type assertion
    userId
})
  



    ws.on('message' , async function message(data){
        // when message comes in joson format  so conver inoto a string
// ..>>>>>

let parseData;
if(typeof data !== 'string'){
  parseData = JSON.parse(data.toString());
}else{
    parseData = JSON.parse(data);
}



//........>>>>
        // const parseData =JSON.parse(data as  unknown as string)

        // second step is how to join the room 
        //check the parsedata.type === "join room " the find out in the user[] ws and push in the user

      if (parseData.type === "join_room") {
  const user = users.find(x => x.ws === ws);
  if (user && !user.rooms.includes(String(parseData.roomId))) {
    user.rooms.push(String(parseData.roomId));
  }
}

// Now how to leave rooms
// check the parseData.type === "live room"
//then find out in ws in user roomId and using filter remove the roomId 

if(parseData.type === "leave_room"){
    const user = users.find(x=>x.ws=== ws);
    if(!user){
        return
    }
   user.rooms = user.rooms.filter(x => x !== String(parseData.roomId));


}


//Now user want to chat so
//first check the parseData === chat 
//in parseData we will get 
//{type:"chat",
// message :"hii there",
// roomId :"123"}
if (parseData.type === "chat") {
  const roomId = String(parseData.roomId);
  const shape = JSON.parse(parseData.message); // frontend se string aata hai, parse kar liya

  // DB me save karte time string store karo
  await prismaClient.chat.create({
    data: {
      roomId: Number(roomId),
      message: JSON.stringify(shape),
      userId
    }
  });

  // Ab client ko object bhejo, string nahi
  users.forEach(user => {
    if (user.rooms.includes(roomId)) {
      user.ws.send(JSON.stringify({
        type: "chat",
        message: shape, // ✅ ab object jaa raha hai
        roomId
      }));
    }
  });
}


    })
});