import { Router } from "express";
import BaseController from "./BaseController";
import { Route$PatternMatchedEvent } from "sap/ui/core/routing/Route";
import View from "sap/ui/core/mvc/View";
import JSONModel from "sap/ui/model/json/JSONModel";
import Button from "sap/m/Button";
import FlexBox from "sap/m/FlexBox";
import VBox from "sap/m/VBox";
import Context from "sap/ui/model/odata/v4/Context";
import Utils from "../utils/Utils";
import Control from "sap/ui/core/Control";
import SimpleForm from "sap/ui/layout/form/SimpleForm";
import SimpleFormValidator from "../utils/validator";
import MessageBox from "sap/m/MessageBox";


/**
 * @namespace com.ya.books.controller
 */

export default class Details extends BaseController {
    
    formFragments : VBox[] = [];
    action:String;
    aux : boolean = true;

    public onInit () : void | undefined {
        const router = this.getRouter();
        router.getRoute("RouteDetails")?.attachPatternMatched(this.onMatchedObject.bind(this)); 
        
    }

    private loadModel (): void {
        const data = {
            bookCode:"",
            title: "",
            description: "",
            author: "",
            category_ID: "",
            language_code: "",
            publicationYear: "",
            rating: null,
            price: null,
            currency_code: "USD",
            stock_code: ""
        };
        const model = new JSONModel(data);
        this.setModel(model, "form");

    }

    private onMatchedObject(event: Route$PatternMatchedEvent) : void{
        let arg = event.getParameter("arguments") as any;
        let key = arg.key;
        let action = arg.action as String;
        this.action = action;
        let view = this.getView()  as View;
        let model = this.getModel("view") as JSONModel;

        this.loadModel();
        
        view.bindElement({
            path: `/BooksSet(ID=${key})`,
            parameters: {
                $select: 'bookCode,title,description,author,category_ID,language_code,publicationYear,rating,price,currency_code,stock_code'
            },           
            events: {
                dataRequested : () => {
                    view.setBusy(true);
                },
                dataReceived: () => {
                    view.setBusy(false);
                    if (model.getProperty("/action") === 'create' && this.aux ) {
                        console.log('acction create')
                        this.toggleButtonAndView(true);
                    } else {
                        this.showFormFragment('Display');
                    }
                }
            }
        });
    }

    private validate () : boolean {
        const oValidator = new SimpleFormValidator();
        const vbox = this.formFragments[1] as VBox;
        const aggregation = vbox.getAggregation("items") as Control[];
        const simpleForm = aggregation[0] as SimpleForm;       

        return  oValidator.validate(simpleForm); 
    } 

    private getFragmentId(sFragmentName: string): string {
        return (this.getView()as View).createId(sFragmentName);
    }
    public toggleButtonAndView (bEdit : boolean) : void {
        (this.byId("edit") as Button).setVisible(!bEdit);
        (this.byId("save") as Button).setVisible(bEdit);
        (this.byId("cancel") as Button).setVisible(bEdit);

        this.showFormFragment (bEdit? "Change" : "Display"  )
    }
    
    private async showFormFragment (sFramentName : string) : Promise<void> {
        const flexbox = this.byId("formInformation") as FlexBox;
        flexbox.removeAllItems();

        const vbox = await this.getFormFragment(sFramentName);
        flexbox.addItem(vbox);

        //if (sFramentName == 'Change') {
        //    this.validate();
       // }
    }
    private async getFormFragment(sFragmentName : string) : Promise<VBox> {
        const index = (sFragmentName === 'Display')?  0 : 1;
        const view = this.getView() as View;
        let pFormFragment = this.formFragments[index];

        if (!pFormFragment) {

            pFormFragment = await <Promise<VBox>> this.loadFragment({
                id: view.getId(),
                name: 'com.ya.books.fragment.'+sFragmentName
            });

            this.formFragments[index] = pFormFragment;
        }

        return pFormFragment;
    }

      public toggleFullScreen () : void {
        const view = this.getModel("view") as JSONModel;
        const bFullScreen = view.getProperty("/actionButtonsInfo/midColumn/fullScreen");    //false
        view.setProperty("/actionButtonsInfo/midColumn/fullScreen", !bFullScreen );         //true

        if (!bFullScreen) {     //false
            view.setProperty("/previousLayout", view.getProperty("/layout"));       
            view.setProperty("/layout","MidColumnFullScreen");
        } else {    //true
            view.setProperty("/layout", view.getProperty("/previousLayout"));      
        }
    }

    public handleEditPress () : void {
        const bidingContext = this.getView()?.getBindingContext() as Context;
        const formModel = this.getModel("form") as JSONModel;
        const utils = new Utils();
        console.log(bidingContext.getProperty("title"));
        formModel.setData(utils.copy(bidingContext));

        console.log(formModel.getData());
        

        this.toggleButtonAndView(true);
    }

    public async handleDeletePress () : Promise<void> {
        const bidingContent = this.getView()?.getBindingContext() as Context;
        const utils = new Utils();
        try {
           await utils.crud(this,'delete', bidingContent);  
        } catch (error) {
            
        }
        this.onCloseDetailsPress();
    }

     public onCloseDetailsPress () : void {
        console.log('close');
        const model = this.getModel("view") as JSONModel;
        model.setProperty("/actionButtonsInfo/midColumn/fullScreen", false);
        model.setProperty("/layout","OneColumn");
        this.getRouter().navTo("RouteMaster");
        this.handleCancelPress();
    }
    

    public async handleSavePress () : Promise<void> {
       
        if (!this.validate()) {
            const oResourceBundle = this.getResourceBundle();
            MessageBox.error(oResourceBundle.getText("validateError") || 'not text defined');
        } else {
           const bidingContent = this.getView()?.getBindingContext() as Context;
           const form = this.getModel("form") as JSONModel;
           const model = this.getModel("view") as JSONModel;
           model.setProperty("/action", "edit");
           const utils = new Utils();
           await utils.crud(this, 'update', bidingContent, form);
           this.toggleButtonAndView(false);

           if (this.action === 'create') {
                this.aux = false;
           }
           this.loadModel();
        }
        
    }

    public handleCancelPress () : void {
        this.loadModel();
        this.toggleButtonAndView(false);
    }

   

}