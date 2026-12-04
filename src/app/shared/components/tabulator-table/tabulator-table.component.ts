import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewEncapsulation,
} from "@angular/core";
import { ColumnDefinition, TabulatorFull } from "tabulator-tables";

@Component({
  selector: "app-tabulator-table",
  templateUrl: "./tabulator-table.component.html",
  styleUrls: ["./tabulator-table.component.scss"],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
})
export class TabulatorTableComponent implements OnChanges {
  @Input() tableData: any[] = [];
  @Output() dataUpdate = new EventEmitter<any[]>();
  @Input() columnNames: ColumnDefinition[] = [];
  tab = document.createElement("div");
  private tabulator!: TabulatorFull;

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    this.drawTable();
  }

  private drawTable(): void {
    this.tabulator = new TabulatorFull(this.tab, {
      data: this.tableData,
      reactiveData: true,
      columns: this.columnNames,
      layout: "fitColumns",
      responsiveLayout: true,
      layoutColumnsOnNewData: true,
      autoResize: true,
      responsiveLayoutCollapseUseFormatters: true,
    });
    document.getElementById("tabular-table")?.appendChild(this.tab);
    this.tabulator.on("dataChanged", (data: any[]) => {
      this.dataUpdate.emit(data);
      this.tabulator.redraw(true);
    });
  }
}
