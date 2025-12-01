import FilterBar, { FilterBar$ClearEvent, FilterBar$SearchEvent } from "sap/ui/comp/filterbar/FilterBar";
import BaseController from "./BaseController";
import Control from "sap/ui/core/Control";
import Filter from "sap/ui/model/Filter";
import Table from "sap/m/Table";
import ODataListBinding from "sap/ui/model/odata/v4/ODataListBinding";
import Input from "sap/m/Input";
import ComboBox from "sap/m/ComboBox";
import RatingIndicator from "sap/m/RatingIndicator";
import RangeSlider from "sap/m/RangeSlider";
import MultiComboBox from "sap/m/MultiComboBox";
import Event from "sap/ui/base/Event";
import ColumnListItem from "sap/m/ColumnListItem";
import Context from "sap/ui/model/Context";
import JSONModel from "sap/ui/model/json/JSONModel";
import Utils from "../utils/Utils";

/**
 * @namespace com.ya.books.controller
 */
export default class Main extends BaseController {

    /*eslint-disable @typescript-eslint/no-empty-function*/
    public onInit(): void {

    }
    public onSearchPress(event:FilterBar$SearchEvent){
        let controls = event.getParameter("selectionSet") as Control[];
        let aFilters = [];
        
        let input = (controls[0] as Input).getValue();
        let category = (controls[1] as ComboBox).getSelectedKey();
        let lenguaje = (controls[2] as ComboBox).getSelectedKey();
        let year = (controls[3] as ComboBox).getSelectedKey();
        let stock = (controls[4] as MultiComboBox).getSelectedKeys();
        let rating = (controls[5] as RatingIndicator).getValue();
        let min = (controls[6] as RangeSlider).getValue();
        let max = (controls[6] as RangeSlider).getValue2();
        
        
        if (input) {
            
            const filterID = new Filter("bookCode", "Contains", input);
            const filterTitle = new Filter("title", "Contains", input);
            aFilters.push(new Filter({
            filters: [filterID,filterTitle],
           and: false
            }));
            
        }
       
        

        if (category) {
            aFilters.push(new Filter("category_ID","EQ", category)); 
        }

        if (lenguaje) {
            aFilters.push(new Filter("language_code","EQ", lenguaje));
        }
       
        if (year) {
 
            aFilters.push(new Filter("publicationYear","EQ", year))
        }

        if (rating) {
           aFilters.push(new Filter("rating","LE", rating)); 
        }

        if (min || max) {
            aFilters.push(new Filter("price","BT", min, max));
        }

        if (stock) {
            this.pushArrayFilter(stock,"stock_code",aFilters);
        }

        this.applyFilters(aFilters);
    }

    private  pushArrayFilter(aFilterValues: string[], sModelProperty: string, aMasterFilters: Filter[]): void {
    
        if (aFilterValues.length === 0) {
            return; 
        }

        const aIndividualFilters = aFilterValues.map(sValue => 
            new Filter(sModelProperty,"EQ", sValue)
        );
        
        const oCombinedORFilter = new Filter(aIndividualFilters, false); 
        
        aMasterFilters.push(oCombinedORFilter);
   }
    private applyFilters (filters : Filter[]) : void {
        const table = this.byId("table") as Table;
        const context = table.getBinding("items") as ODataListBinding;
        context.filter(filters);
    }
     public onClearPress (event: FilterBar$ClearEvent) : void {
        let controls = event.getParameter("selectionSet") as Control[];

        (controls[0] as Input).setValue("");
        (controls[1] as ComboBox).setSelectedKey("");
        (controls[2] as ComboBox).setSelectedKey("");
        (controls[3] as ComboBox).setSelectedKey("");
        (controls[4] as MultiComboBox).setSelectedKeys([]);
        (controls[5] as RatingIndicator).setValue("");
        (controls[6] as RangeSlider).setValue(0,{});
        (controls[6] as RangeSlider).setValue2(100);
        

        this.applyFilters([]);
    }

    public onNavToDetails(event: Event) : void{
        const item = (event.getSource() as Table).getSelectedItem() as ColumnListItem;
        const bidingContent = item.getBindingContext() as Context;
        const id = bidingContent.getProperty("ID") as String;
        const model = this.getModel("view") as JSONModel;

        model.setProperty("/layout","TwoColumnsMidExpanded");
        model.setProperty("/action","edit");
        
        const router = this.getRouter();
        router.navTo("RouteDetails",{
            key: id,
            action: 'edit'
        });
    }

     public async handleCreatePress (): Promise<void> {
        const utils = new Utils();
        const id = await utils.crud(this, 'create');
        const view = this.getModel("view") as JSONModel;
        view.setProperty("/action", 'create' );
        view.setProperty("/layout", 'TwoColumnsMidExpanded' );
        const router = this.getRouter();
        router.navTo("RouteDetails", {
            key: id,
            action: 'create'
        })

    }
}
