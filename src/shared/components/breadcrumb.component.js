import Link from 'next/link';
import { useRouter } from 'next/router';

export default function BreadcrumbComponent({ items }) {
    const router = useRouter();

    return (
        <nav className="flex items-center space-x-1 text-sm font-medium text-gray-500 dark:text-gray-400 mb-6">
            {items.map((item, index) => (
                <div key={index} className="flex items-center">
                    {index > 0 && (
                        <svg className="w-4 h-4 mx-2 text-gray-400 dark:text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                    )}
                    {index === items.length - 1 ? (
                        <span className="text-gray-900 dark:text-white font-semibold">
                            {item.label}
                        </span>
                    ) : (
                        <Link
                            href={item.href}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors duration-200 hover:underline"
                        >
                            {item.label}
                        </Link>
                    )}
                </div>
            ))}
        </nav>
    );
}

// Helper function to generate breadcrumb items based on current route
export function generateBreadcrumbs(pathname) {
    const segments = pathname.split('/').filter(Boolean);
    const breadcrumbs = [];
    
    let currentPath = '';
    
    segments.forEach((segment, index) => {
        currentPath += `/${segment}`;
        
        // Convert segment to readable label
        let label = segment
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
        
        // Special cases for better labels
        const labelMap = {
            'hrms': 'HRMS',
            'payroll': 'Payroll',
            'salary-sheet': 'Salary Sheets',
            'salary-sheets': 'Salary Sheets',
            'salary-components': 'Salary Components',
            'salary-structures': 'Salary Structures',
            'leave-management': 'Leave Management',
            'attendance-config': 'Attendance Config',
            'attendance-configuration': 'Attendance Configuration'
        };
        
        label = labelMap[segment] || label;
        
        breadcrumbs.push({
            label,
            href: currentPath
        });
    });
    
    return breadcrumbs;
} 