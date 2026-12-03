"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var WAYPOINT_PATTERN = "roygbv";
var colorAt = function (index) { return WAYPOINT_PATTERN[index % WAYPOINT_PATTERN.length]; };
function buildIndex() {
    var index = new Map();
    for (var a = 0; a < WAYPOINT_PATTERN.length; a++) {
        for (var b = a + 1; b <= a + WAYPOINT_PATTERN.length; b++) {
            var A = colorAt(a);
            var B = colorAt(b);
            index.set("".concat(A).concat(B), b);
        }
    }
    return index;
}
var index = buildIndex();
function part1() {
    return index;
}
function part2() {
    return '';
}
console.log('part 1', part1());
console.log('part 2', part2());
