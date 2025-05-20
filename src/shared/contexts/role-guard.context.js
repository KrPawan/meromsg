import { useSession } from "next-auth/react";
import { createContext, useContext, useEffect, useState } from "react";

const RoleGuardContext = createContext();

export const RoleGuardProvider = ({ children }) => {

    const [allPrivileges, setAllPrivileges] = useState([]);
    const { data: session } = useSession();
    const [isGlobalAdmin, setIsGlobalAdmin] = useState(false);

    useEffect(() => {
        if (session) {
            setAllPrivileges(session.user.permissions || []);
            setIsGlobalAdmin(session.user.permissions?.length == 6);
        }
    }, [session])

    const hasPrivilege = (privileges) => {
        if (!privileges || !privileges.length) return false;
        if (isGlobalAdmin) return true;

        return allPrivileges.some(privilege => privileges.includes(privilege));
    }

    return (
        <RoleGuardContext.Provider value={{hasPrivilege}}>
            {children}
        </RoleGuardContext.Provider>
    );
};

// Custom hook to use RoleGuard
export const useRoleGuard = () => useContext(RoleGuardContext);
