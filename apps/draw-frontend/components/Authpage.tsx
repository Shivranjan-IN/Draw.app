"use client";

export function AuthPage({isSignin}: {
    isSignin: boolean
}) {
    return <div className="w-screen h-screen flex justify-center items-center p-5 m-23">
        <div className="p-6 m-2 bg-white rounded border shadow gap-4 ">
            <div className="p-2 border rounded-sm shadow-md ">
                <input className="focus:outline-none focus:ring-0" type="text" placeholder="Email"></input>
            </div>
            <div className="p-2 border rounded-sm shadow-md ">
                <input className="focus:outline-none focus:ring-0"  type="password" placeholder="password"></input>
                
            </div>

            <div className="pt-4   flex justify-center items-center">
                <button className="bg-primary rounded p-4  mx-10 shadow flex items-center h-12 px-6 hover:bg-blue-200
                " onClick={() => {

                }}>{isSignin ? "Sign in" : "Sign up"}</button>
            </div>
        </div>
    </div>
}