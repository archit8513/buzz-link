"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formateDateLocal = exports.formateTimeLocal = void 0;
const formateTimeLocal = (date) => {
    return date.toLocaleString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false, // Use 24-hour format
    });
};
exports.formateTimeLocal = formateTimeLocal;
const formateDateLocal = (date) => {
    return date
        .toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    })
        .replace(/\//g, "-");
};
exports.formateDateLocal = formateDateLocal;
const formateDateTimeLocal = (date) => {
    return date
        .toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour12: false,
        minute: "2-digit",
        hour: "2-digit",
    })
        .replace(/\//g, "-");
};
console.log(formateDateTimeLocal);
