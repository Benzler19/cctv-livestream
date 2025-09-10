import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import { Card, Button, InputText, DataTable, Column, Menu, Dialog, Toast } from "primereact"
import { Breadcrumbs, Typography } from "@mui/material"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Loading, Enum } from "../../component/customComponent"
import { OwnerModel } from "../../model"
//เพิ่มจุดนี้
import InsertModal from "./insert.modal"

const owner_model = new OwnerModel()

class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      owner_table_uuid: "",
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let owner = await owner_model.getOwnerBy()
      this.setState({
        owner: owner.data,
        loading: false,
        enumPrefix: Enum.prefixEnum,
      })
    })

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await owner_model.deleteOwnerById({
            owner_table_uuid: code,
          })
          if (res.require) {
            this.toast.show(
              {
                severity: "info",
                summary: "ลบข้อมูล",
                detail: "ลบข้อมูลสำเร็จ",
                life: 3000,
              },
              this._fetchData()
            )
          } else {
            this.setState(
              {
                loading: false,
              },
              () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                })
              }
            )
          }
        })
    })
  }

  onRowSelect = (event) => {
    this.props.history.push(`/owner/detail/${event.data.owner_table_uuid}`)
    this.setState({
      selectedProduct: event.data,
    })
  }

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION

    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-right">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 || true ? (
          <span>
            <Link style={{ textDecoration: "none" }} to="/owner/insert">
              <Button
                icon="pi pi-plus"
                type="submit"
                style={{ display: "flex", marginLeft: "auto" }}
                className={"border-round-md h-2rem"}
                onClick={() => this.setState({ show_ins: true, owner_table_uuid: "" })}
                label="เพิ่มผู้ดูแล"
                severity="primary"
                rounded
                size="small"
              />
            </Link>
          </span>
        ) : null}
      </div>
    )
    let items = []
    if (permission_view === 1 || true) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/owner/detail/${this.state.owner_table_uuid}`)
        },
      })
    }
    if (permission_edit === 1 || true) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.setState({ owner_table_uuid: this.state.owner_table_uuid, show_ins: true })
        },
      })
    }
    if (permission_delete === 1 || true) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.owner_table_uuid)
        },
      })
    }

    const stPrefix = (rowData) => {
      let namePrefix = "";
      this.state.enumPrefix.forEach((e) => {
        if (rowData.owner_prefix == e.id) {
          namePrefix = e.name;
        }
      });
      return namePrefix;
    };

    return (
      <>
        <Loading show={this.state.loading} />
        <Toast ref={(el) => (this.toast = el)} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            ข้อมูลผู้ดูแล
          </Typography>
        </Breadcrumbs>

        <Card title="ข้อมูลผู้ดูแล" subTitle={<hr className="opacity-50" />} className={"shadow-3"}>
          <DataTable
            value={this.state?.owner}
            tableStyle={{ minWidth: "50rem" }}
            paginator
            rows={10}
            selectionMode="single"
            selection={this.state.selectedProduct}
            onSelectionChange={(e) => this.setState({ selectedProduct: e.value })}
            onRowSelect={this.onRowSelect}
            rowsPerPageOptions={[10, 20, 30, 50]}
            header={header}
            globalFilter={this.state.global_filter}
            size="small"
            className={"text-center"}
          >
            <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
            <Column field={stPrefix} sortable header="คำนำหน้า"></Column>
            <Column field="owner_fullname" header="ชื่อ-สกุล" body={(row) => `${row.owner_fname} ${row.owner_lname}`}  sortable/>
            <Column field="owner_tel" sortable header="เบอร์โทรศัพท์"></Column>
            <Column
              field=""
              header="การจัดการ"
              body={(rowData) => (
                <div>
                  <Menu model={items} popup ref={(el) => (this.menu = el)} id="popup_menu" />
                  <Button
                    label=""
                    icon="pi pi-ellipsis-h"
                    className="p-button-sm p-button-outlined p-button-secondary"
                    style={{ height: "0.5rem", weight: "0.5rem" }}
                    onClick={(event) => {
                      this.menu.toggle(event)
                      this.setState({ owner_table_uuid: rowData.owner_table_uuid })
                    }}
                    aria-controls="popup_menu"
                    aria-haspopup
                  />
                </div>
              )}
            />
          </DataTable>
        </Card>
        <InsertModal
          id={this.state.owner_table_uuid}
          user={this.props.USER.username}
          show={this.state.show_ins}
          onClose={() => this.setState({ show_ins: false }, () => this._fetchData())}
        />
      </>
    )
  }
}

export default ViewComponent
