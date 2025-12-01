import Context from "sap/ui/model/odata/v4/Context";
import Controller from "sap/ui/core/mvc/Controller";
import JSONModel from "sap/ui/model/json/JSONModel";
import ODataModel from "sap/ui/model/odata/v4/ODataModel";
import ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import UIComponent from "sap/ui/core/UIComponent";
import ResourceModel from "sap/ui/model/resource/ResourceModel";
import ResourceBundle from "sap/base/i18n/ResourceBundle";
import Message from "sap/ui/core/message/Message";
import MessageBox from "sap/m/MessageBox";
import Model from "sap/ui/model/Model";
import View from "sap/ui/core/mvc/View";

/**
 * @namespace com.ya.books.utils
 */



export default class Utils {

    public copy(bidingContext: Context): object {

        let oData = {
            bookCode: bidingContext.getProperty("bookCode"),
            title: bidingContext.getProperty("title"),
            description: bidingContext.getProperty("description"),
            author: bidingContext.getProperty("author"),
            category_ID: bidingContext.getProperty("category_ID"),
            language_code: bidingContext.getProperty("language_code"),
            publicationYear: bidingContext.getProperty("publicationYear"),
            rating: bidingContext.getProperty("rating"),
            price: bidingContext.getProperty("price"),
            currency_code: bidingContext.getProperty("currency_code"),
            stock_code: bidingContext.getProperty("stock_code"),
        };

        return oData;

    }
    public async crud(controller: Controller, action: String, bindingContext?: Context, model?: JSONModel): Promise<void | string> {
        const oResourceBundle = ((controller.getOwnerComponent() as UIComponent).getModel("i18n") as ResourceModel).getResourceBundle() as ResourceBundle;

        console.log(action);

        if (action === 'create') {
            return await this.create(controller);
        }

        return new Promise((resolve, reject) => {
            MessageBox.confirm(oResourceBundle.getText("question") || 'no text defined', {
                actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.OK,
                onClose: async (sAction: string) => {
                    if (sAction === MessageBox.Action.OK) {
                        switch (action) {
                            case 'update':  await this.update(controller, bindingContext, model); break;
                            case 'delete':  await this.delete(controller, bindingContext); break; 
                        }
                        resolve();
                    } else {
                        reject();
                    }
                }
            });
        });

    }
    private async create(controller: Controller): Promise<string> {
        const model = (controller.getOwnerComponent()?.getModel() as ODataModel);
        const bindinList = model.bindList("/BooksSet") as ODataListBinding;
        const context = bindinList.create() as Context;
        await context.created();
        const id = context.getProperty("ID");
        console.log(id);
        return id;
    }
    private async update(controller: Controller, bidingContent?: Context, model?: JSONModel): Promise<void> {

        const view = controller.getView() as View;
        const $this = this;
        view.setBusy(true);
        return new Promise(async (resolve, reject) => {
            try {
                await bidingContent?.setProperty("bookCode", model?.getProperty("/bookCode"))
                await bidingContent?.setProperty("title", model?.getProperty("/title"))
                await bidingContent?.setProperty("description", model?.getProperty("/description"))
                await bidingContent?.setProperty("author", model?.getProperty("/author"))
                await bidingContent?.setProperty("category_ID", model?.getProperty("/category_ID"))
                await bidingContent?.setProperty("language_code", model?.getProperty("/language_code"))
                await bidingContent?.setProperty("publicationYear", model?.getProperty("/publicationYear"))
                await bidingContent?.setProperty("rating", model?.getProperty("/rating"))
                await bidingContent?.setProperty("price", model?.getProperty("/price"))
                await bidingContent?.setProperty("currency_code", model?.getProperty("USD"))
                await bidingContent?.setProperty("stock_code", model?.getProperty("/stock_code"))
                $this.refresh(controller);
                view.setBusy(false);
                resolve();
            } catch (error) {
                view.setBusy(false);
                reject();
            }
        })

    }
    private async delete(controller: Controller, bidingContent?: Context): Promise<void> {
        const view = controller.getView() as View;
        view.setBusy(true);
        return new Promise(async (resolve, reject) => {
            try {
                await bidingContent?.delete();
                view.setBusy(false);
                this.refresh(controller);
                resolve();
            } catch (error) {
                view.setBusy(false);
                reject();
            }
            console.log('termina try');
        });
    }

    private refresh(controller: Controller): void {
        const model = (controller.getOwnerComponent() as UIComponent).getModel() as ODataModel;
        model.refresh();
    }
}