/**
 * Safe event handler utilities to prevent destructuring errors
 */

/**
 * Safely destructure properties from e.target with validation
 * @param {Event} e - The event object
 * @param {string[]} properties - Array of property names to destructure
 * @returns {Object} Object with destructured properties or null if invalid
 */
export const safeDestructureEvent = (e, properties = ['name', 'value']) => {
    if (!e || !e.target) {
        console.warn('Event handler: Invalid event object received');
        return null;
    }
    
    const result = {};
    for (const prop of properties) {
        result[prop] = e.target[prop] || '';
    }
    
    return result;
};

/**
 * Safe handleInputChange function that can be used across components
 * @param {Event} e - The event object
 * @param {Function} setState - State setter function
 * @param {Function} setErrors - Optional error setter function
 * @param {string} componentName - Name of the component for logging
 */
export const safeHandleInputChange = (e, setState, setErrors = null, componentName = 'Component') => {
    const eventData = safeDestructureEvent(e, ['name', 'value', 'type', 'checked', 'required']);
    
    if (!eventData) {
        console.warn(`${componentName}: Invalid event object received in handleInputChange`);
        return;
    }
    
    const { name, value, type, checked, required } = eventData;
    
    // Handle validation if setErrors is provided
    if (setErrors && required) {
        setErrors((prev) => ({
            ...prev,
            [name]: value ? "" : `${name.toCamelCase()} is required`
        }));
    }
    
    // Update state
    setState((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
    }));
};

/**
 * Safe handleInputChange for forms that use 'id' instead of 'name'
 * @param {Event} e - The event object
 * @param {Function} setState - State setter function
 * @param {string} componentName - Name of the component for logging
 */
export const safeHandleInputChangeById = (e, setState, componentName = 'Component') => {
    const eventData = safeDestructureEvent(e, ['id', 'value']);
    
    if (!eventData) {
        console.warn(`${componentName}: Invalid event object received in handleInputChange`);
        return;
    }
    
    const { id, value } = eventData;
    
    setState((prev) => ({
        ...prev,
        [id]: value
    }));
}; 