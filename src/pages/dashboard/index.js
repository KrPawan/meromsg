"use client";

import { useEffect, useState } from 'react';
import StudentService from '../../services/student.service'

export default function DashboardComponent() {

    const [users, setUsers] = useState([]);

    useEffect(() => {
        const fetchUsers = async () => {
            const response = await StudentService.getAllStudents();

            if (response.ok) {
                setUsers(await response.json())
            }
        }

        fetchUsers();
    }, []);

    return (
        <>
            {users.map(user => {
                return (
                    <div key={user.id} className="p-4 mb-4 text-sm text-blue-800 rounded-lg bg-blue-50 dark:bg-gray-800 dark:text-blue-400" role="alert">
                        <span className="font-medium">Info alert!</span> {user.name}.
                    </div>
                );
            })}
        </>
    );
}