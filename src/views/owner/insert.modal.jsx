import React from "react"
import { Button, Dropdown, Dialog, Toast, InputText } from "primereact"
import { OwnerModel } from "../../model"
import { Row, Col, Loading, Enum } from "../../component/customComponent"
import Swal from "sweetalert2"
const owner_model = new OwnerModel()
class InsertModal extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      check_ins: 0,
      loading: false,
      header: "เพิ่มกล้อง",
    }
  }

  componentDidUpdate(props_old) {
    if (!props_old.show && this.props.show) {
      this._fetchData()
    }
  }

  componentDidMount() {
    this._fetchData()
  }

  _fetchData = () =>
    this.setState({ loading: true }, async () => {
      let owner = await owner_model.getOwnerBy({})
      let owner_update = await owner_model.getOwnerById({ owner_table_uuid: this.props.id })
      let {
        owner_table_uuid,
        owner_fname,
        owner_lname,
        owner_prefix,
        owner_tel,
        is_active,
        description
      } = owner_update.data[0] || {}
      this.setState({
        owner_table_uuid,
        owner_fname,
        owner_lname,
        owner_prefix,
        owner_tel,
        description,
        is_active,
        check_ins: owner_update.data.length > 0 ? 1 : 0,
        header: owner_update.data.length > 0 ? 'แก้ไขข้อมูลผู้ดูแล' : 'เพิ่มข้อมูลผู้ดูแล',
        owner: owner.data,
        loading: false,
        enumPrefix: Enum.prefixEnum,
      })
    })

  checkSubmit = () => {
    if (this.state.owner_fname == "" || this.state.owner_fname === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "กรุณากรอกชื่อจริง", life: 3000 })
      return false
    }
    if (this.state.owner_lname == "" || this.state.owner_lname === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "กรุณากรอกนามสกุล", life: 3000 })
      return false
    }
    if (this.state.owner_tel == "" || this.state.owner_tel === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "กรุณากรอกเบอร์โทรศัพท์", life: 3000 })
      return false
    }
    if (this.state.owner_prefix == "" || this.state.owner_prefix === undefined) {
      this.toast.show({ severity: "warn", summary: "โปรดกรอกข้อมูลให้ครบถ้วน", detail: "กรุณาเลือกคำนำหน้า", life: 3000 })
      return false
    }else {
      return true
    }
  }

  _handleClose = () => this.props.onClose()

  handleSubmit = (e) => {
    e.preventDefault()
    let value_to_use = {
      owner_table_uuid: this.state.owner_table_uuid,
      owner_fname: this.state.owner_fname,
      description: this.state.description,
      owner_lname: this.state.owner_lname,
      owner_tel: this.state.owner_tel,
      owner_prefix: this.state.owner_prefix,
      is_active: this.state.is_active,
      user_id: this.props.user,
    }
    this.checkSubmit() &&
      this.setState({ loading: true }, async () => {
        let res
        this.state.check_ins === 0 ? (res = await owner_model.insertOwner(value_to_use)) : (res = await owner_model.updateOwnerById(value_to_use))

        if (res.require) {
          this.setState({ loading: false }, () => {
            this.toast.show({ severity: "success", summary: "บันทึกข้อมูลสำเร็จ", detail: "บันทึกข้อมูลสำเร็จ", life: 3000 })
            this._handleClose()
          })
        } else {
          this.setState({ loading: false }, () => {
            this.toast.show({ severity: "warn", summary: "เกิดข้อผิดพลาด", detail: "กรุณาตรวจสอบก่อนบันทึกข้อมูล", life: 3000 })
          })
        }
      })
  }

  render() {
    let { owner } = this.state
    return (
      <>
        <Loading show={this.state.loading} />
        <Toast ref={(el) => (this.toast = el)} />
        <Dialog
          className="z-auto"
          header={this.state.header}
          visible={this.props.show}
          style={{ width: "90vh", height: "50vh" }}
          onHide={() => this._handleClose()}
          draggable={false}
          footer={() => (
            <>
              <Button severity="primary" className={"m-1"} label="บันทึก" onClick={(e) => this.handleSubmit(e)} />
              <Button severity="secondary" className={"m-1"} label="ยกเลิก" onClick={() => this._handleClose()} />
            </>
          )}
        >
          <label htmlFor="owner_prefix">ผู้ติดต่อในพื้นที่</label>
            <hr style={{opacity:"8"}}/>
          <Row>
          <Col md={2}>
              <label htmlFor="owner_prefix">คำนำหน้า</label>
              <br />
              <Dropdown
                style={{ height: "2.5rem" }}
                className={"p-inputtext-sm col-12 p-0"}
                value={parseInt(this.state.owner_prefix)}
                options={this.state.enumPrefix}
                onChange={(e) => {
                  this.setState({
                    owner_prefix: e.target.value,
                  });
                }}
                optionLabel="name"
                optionValue="id"
                //showClear
                placeholder="เลือกคำนำหน้า"
                required
              />
            </Col>
            <Col md={5}>
              <label htmlFor="owner_fname">ชื่อจริง</label>
              <br />
              <InputText
                className="p-inputtext-sm w-full"
                value={this.state.owner_fname || ''}
                onChange={(e) => this.setState({ owner_fname: e.target.value })}
                placeholder="กรุณาระบุชื่อจริง"
              />
            </Col>
            <Col md={5}>
              <label htmlFor="owner_lname">นามสกุล</label>
              <br />
              <InputText
                className="p-inputtext-sm w-full"
                value={this.state.owner_lname || ''}
                onChange={(e) => this.setState({ owner_lname: e.target.value })}
                placeholder="กรุณาระบุนามสกุล"
              />
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <label htmlFor="owner_tel">เบอร์โทรศัพท์</label>
              <br />
              <InputText
                className="p-inputtext-sm w-full"
                value={this.state.owner_tel || ''}
                onChange={(e) => this.setState({ owner_tel: e.target.value })}
                placeholder="กรุณาระบุนามสกุล"
                keyfilter="int"
              />
            </Col>
            <Col md={6}>
              <label htmlFor="description">รายละเอียด</label>
              <br />
              <InputText
                className="p-inputtext-sm w-full"
                value={this.state.description || ''}
                onChange={(e) => this.setState({ description: e.target.value })}
                placeholder="รายละเอียด"
              />
            </Col>
          </Row>
        </Dialog>
      </>
    )
  }
}

export default InsertModal
