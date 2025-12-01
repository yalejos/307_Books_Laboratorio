/// <reference types="@types/openui5" />
import Component from "sap/ui/core/Component";
import Control from "sap/ui/core/Control";
export default class Validator {
    private watchedControls;
    private resourceBundle;
    private isValid;
    private possibleAggregations;
    private validationProperties;
    constructor(component: Component);
    validate(control: Control): boolean;
    private validateControl;
    protected isValidationRequired(control: any): boolean;
    private validateRequired;
    private validateConstraints;
    private validateValue;
    private setControlToValid;
    clearValueState(control: any): void;
    private addMessage;
    private getFirstType;
    private setValueState;
    private recursiveCall;
    private convertValueStateToMessageType;
    private getController;
    private callValidationMethod;
    private getValidation;
}
