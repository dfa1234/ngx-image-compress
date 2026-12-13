// @ts-check
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = tseslint.config(
    {
        files: ["**/*.ts"],
        extends: [...tseslint.configs.recommended, ...angular.configs.tsRecommended],
        processor: angular.processInlineTemplates,
        rules: {
            "@angular-eslint/directive-selector": [
                "error",
                {type: "attribute", prefix: "ngx", style: "camelCase"},
            ],
            "@angular-eslint/component-selector": [
                "error",
                {type: "element", prefix: "ngx", style: "kebab-case"},
            ],
            // The published library must keep linking in old Angular applications (Angular 14+).
            // inject() in field initializers and above all the built-in control flow would raise that floor
            // (a template with @if is declared with minVersion 17 and no longer compiles in Angular 14-16).
            "@angular-eslint/prefer-inject": "off",
        },
    },
    {
        files: ["**/*.html"],
        extends: [...angular.configs.templateRecommended],
        rules: {
            // see above: *ngIf stays, @if would break Angular 14-16 consumers
            "@angular-eslint/template/prefer-control-flow": "off",
        },
    }
);
