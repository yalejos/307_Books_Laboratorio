import BaseController from "./BaseController";
import JSONModel from "sap/ui/model/json/JSONModel";

/**
 * @namespace com.ya.books.controller
 */
export default class App extends BaseController {

    /*eslint-disable @typescript-eslint/no-empty-function*/
    public onInit(): void {
        this.loadView();
    }

    private loadView () : void {
        let data = {
            title: "",
            layout: "OneColumn",
            previousLayout: "",
            actionButtonsInfo: {
                midColumn: {
                    fullScreen: false
                }
            },
            action: 'edit'
        };
        let model = new JSONModel(data);
        this.setModel(model, "view");
    }
}