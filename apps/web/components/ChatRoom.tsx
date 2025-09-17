import axios from "axios";

import {BACKEND_URL} from "../../web/app/room/config"
 async function getChats(roomId:string){
    const respnse = await axios.get(`${BACKEND_URL}/chat/${roomId}`)
    return respnse.data.messages;
}

export  async function ChatRoom({id}:{
    id:string
}) {

    const messages =  await getChats(id);

   
}