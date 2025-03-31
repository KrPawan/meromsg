String.prototype.toCamelCase = function() {
    if (!this) return;

    return this[0].toUpperCase() + this.substring(1);
}