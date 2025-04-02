'use client';

import { initFlowbite } from 'flowbite';
import { memo } from 'react';

/**
 * FlowbiteScript Component
 *
 * This component initializes the Flowbite functionality using the `initFlowbite` function.
 * It is memoized for performance optimization.
 *
 * @component
 * @return {React.Fragment} An empty fragment, as this component doesn't render visible content.
 *
 * @example
 * // Import the component
 * import FlowbiteScript from './FlowbiteScript';
 *
 * // Use the component in your JSX
 * <FlowbiteScript />
 */
const FlowbiteScript = () => {
    // Initialize Flowbite functionality
    if (typeof window !== 'undefined') {
        if (window.FlowbiteInstances?._instances?.Dropdown ||
            Object.keys(window.FlowbiteInstances._instances.Dropdown).length == 0) {
            const interval = setInterval(() => {
                if (window.FlowbiteInstances?._instances?.Dropdown &&
                    Object.keys(window.FlowbiteInstances._instances.Dropdown).length > 0) {
                    console.log("flowbite initialized!");
                    clearInterval(interval); // ✅ Stop checking once flowbite is available
                } else {
                    console.log("flowbite not initialized yet... retrying");
                    initFlowbite(); // 🔄 Reinitialize Flowbite
                }
            }, 100); // ✅ Check every 100ms
        }
    }

    // Return an empty fragment
    return <></>;
};

// Memoize the component for performance optimization
export default memo(FlowbiteScript);