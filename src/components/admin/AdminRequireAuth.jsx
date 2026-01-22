import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AdminAuthContext } from "../context/AdminAuth";

export const AdminRequireAuth = ({children}) =>{
    const {admin} = useContext(AdminAuthContext);

    if(!admin){
        return <Navigate to={`/admin/login`}/>
    }

    return children;
}