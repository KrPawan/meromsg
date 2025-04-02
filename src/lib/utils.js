const toCamelCase = (str) => {
    return str[0].toLowerCase() + str.substring(1);
};

const convertKeysToCamelCase = (obj) => {
    if (Array.isArray(obj)) {
        return obj.map((item) => convertKeysToCamelCase(item));
    } else if (obj !== null && typeof obj === "object") {
        if (obj instanceof Date) {
            return obj;
        }

        return Object.keys(obj).reduce((acc, key) => {
            const camelKey = toCamelCase(key);
            acc[camelKey] = convertKeysToCamelCase(obj[key]);
            return acc;
        }, {});
    }
    return obj;
};

export default convertKeysToCamelCase;
