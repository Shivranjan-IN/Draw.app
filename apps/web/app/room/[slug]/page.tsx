import axios from "axios";

import {BACKEND_URL} from "../../room/config" 
import { WS_URL } from "../../room/config";         

async function getroom(slug:string){
 const respnse = await axios.get(`${BACKEND_URL}/room/${slug}`)
 return respnse.data.id;
}

export default function chatRoom({
    params
}: {
    params: {
        slug: string
}
}) {
    const slug = params.slug
const roomId = getroom(slug);

    return (
        <div>chatRoom</div>
    )
}