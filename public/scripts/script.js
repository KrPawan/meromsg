String.prototype.toCamelCase = function () {
    if (!this) return;

    return this[0].toUpperCase() + this.substring(1);
}

String.prototype.toDDMMYYYY = function () {
    if (!this) return;

    const date = new Date(this);
    const year = date.getFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");

    return `${day}-${month}-${year}`;
}