export default class Constants {
    // SQL operators
    static OR = "$or";
    static AND = "$and";
    static EQUALS = "$eq";
    static NOT_EQUAL = "$ne";
    static GREATER_THAN = "$gt";
    static GREATER_THAN_EQUAL_TO = "$gte";
    static LESS_THAN = "$lt";
    static LESS_THAN_EQUAL_TO = "$lte";
    static IN = "$in";
    static LIKE = "$like";
    static BETWEEN = "$between";
    // Normal operators
    static INCLUDE = "include";
    static EXCLUDE = "exclude";
}

export class DateTimeExtension {
    static currentDateTime() {
        const now = new Date();

        // Format as "YYYY-MM-DD HH:mm:ss"
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const seconds = String(now.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    }
}