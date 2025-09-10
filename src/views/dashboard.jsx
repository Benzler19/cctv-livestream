import React, { useState, useEffect } from "react"
import { styled } from "@mui/material/styles"
import { Dropdown, Button, InputText } from "primereact"
import { Link } from 'react-router-dom';
import { Box, CardContent, Paper, Grid, Typography } from "@mui/material"
import GLOBAL from "../GLOBAL"
import { Map, GoogleApiWrapper, Marker } from "google-maps-react"
import Location from "../assets/image/location.png"
import cctv from "../assets/image/cctv.png"
import cctv_online from "../assets/image/cctv_on.png"
import cctv_offline from "../assets/image/cctv_off.png"
import { Enum } from "../component/customComponent"
import { StyledNum, StyledBox, StyledText, StyledMapDash } from "./styled.component"
import { DeviceModel, SiteModel, AmphuresModel } from "../model"
import axios from 'axios';
import Hls from 'hls.js';
import md5 from 'md5';
import CertificateErrorPopup from './certificate-popup';
const device_model = new DeviceModel()
const site_model = new SiteModel()
const ampuhures_model = new AmphuresModel()

const CustomPaper = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === "dark" ? "#1A2027" : "#fff",
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: "center",
  color: theme.palette.text.secondary,
}))

const Dashboard = (props) => {
  const [state, setState] = useState({
    deviceData: [],
    deviceDataDevice: [],
    siteData: [],
    selectedSite: "",
    defaultCenter: { lat: 14.9788739, lng: 102.0846441 },
    markerPosition: { lat: 14.9788739, lng: 102.0846441 },
    base64String: "",
    enumDeviceOwner: Enum.diviceOwnerEnum,
  })
  const [deviceDetail, setDeviceDetail] = useState([
    {
      site_name: "",
      device_name: "",
      description: "",
      owner_fname: "",
      owner_lname: "",
      name: "",
      owner_tel: "",
      is_active: "",
      latitude: "",
      longitude: "",
      link: "",
    },
  ])
  const [showPopup, setShowPopup] = useState(false);
  const _fetchData = async () => {
    let device = await device_model.getDeviceBy()
    let ampuhures = await ampuhures_model.getAmphuresByProvinceId({
      provinces_id: 19,
    })
    let device_des = await device_model.getDeviceDataBy()
    let site = await site_model.getSiteBy()
    setState({
      ...state,
      siteData: site.data,
      ampuhures: ampuhures.data,
      deviceData: device.data,
      deviceDataDevice: device_des.data,
    })
  }

  useEffect(() => {
    _fetchData()
  }, [])

  const currentDate = new Date()
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  })

  const _onsubmit = async () => {
    const { ampuhure_id, site_id, latitude, longitude, device_table_uuid } = state
    const { lat, lng } = state.markerPosition
    if (ampuhure_id) {
      const device = await device_model.getDeviceByAmphureOrSiteId({
        amphures_table_uuid: ampuhure_id,
        site_id: site_id,
      })
      const site = await site_model.getSiteByAmphureId({
        amphures_table_uuid: ampuhure_id ? ampuhure_id : "",
      })
      if (state.latitude || state.longitude) {
        const _deviceDetail = state.deviceDataDevice.filter((item) => item.device_table_uuid == device_table_uuid)
        setDeviceDetail(
          _deviceDetail.length > 0
            ? _deviceDetail
            : [
              {
                site_name: "",
                device_name: "",
                description: "",
                owner_device: "",
                name: "",
                owner_tel: "",
                is_active: "",
                latitude: "",
                longitude: "",
                link: "",
              },
            ]
        )
        setState({
          ...state,
          deviceData: device.data,
          siteData: site.data,
          markerPosition: { lat: latitude || lat, lng: longitude || lng },
        })
      } else {
        const _deviceDetail = state.deviceDataDevice.filter((item) => item.device_table_uuid == device_table_uuid)
        setDeviceDetail(
          _deviceDetail.length > 0
            ? _deviceDetail
            : [
              {
                site_name: "",
                device_name: "",
                description: "",
                owner_device: "",
                name: "",
                owner_tel: "",
                is_active: "",
                latitude: "",
                longitude: "",
                link: "",
              },
            ]
        )
        setState({
          ...state,
          deviceData: device.data,
          siteData: site.data,
          markerPosition: {
            lat: _deviceDetail.length > 0 ? _deviceDetail[0].latitude : 14.9788739,
            lng: _deviceDetail.length > 0 ? _deviceDetail[0].longitude : 102.0846441,
          },
        })
      }
    } else {
      if (state.latitude || state.longitude) {
        setState({
          ...state,
          markerPosition: { lat: latitude || lat, lng: longitude || lng },
        })
      }
    }
  }
  const filteredDeviceData = state.deviceData
  const onselectedSite = async (e) => {
    const device = await device_model.getDeviceByAmphureOrSiteId({
      site_id: e.target.value,
    })
    setState({
      ...state,
      deviceData: device.data,
      deviceDetail: [
        {
          site_name: "",
          device_name: "",
          description: "",
          owner_device: "",
          name: "",
          owner_tel: "",
          is_active: "",
          latitude: "",
          longitude: "",
        },
      ],
      site_id: e.target.value,
      device_table_uuid: "",
      markerPosition: { lat: 14.9788739, lng: 102.0846441 },
    })
  }
  const onselectedAmphure = async (e) => {
    const site = await site_model.getSiteByAmphureId({
      amphures_table_uuid: e.target.value,
    })
    setState({
      ...state,
      siteData: site.data,
      ampuhure_id: e.target.value,
      site_id: "",
      device_table_uuid: "",
      deviceDetail: [
        {
          site_name: "",
          device_name: "",
          description: "",
          owner_device: "",
          name: "",
          owner_tel: "",
          is_active: "",
        },
      ],
    })
  }
  const generateKey = async (data) => {
    const deviceId = data[0].link;
    // const username = 'admin';
    // const password = '@tamin2023';
    const username = 'devteam@thaiakitech.com';
    const password = '@dm1nt@Dev';
    try {
      const response = await axios.get(`${import.meta.env.VITE_APP_SERVER_NX_CLOUD_URL}/api/getNonce`, { withCredentials: true });
      const { realm, nonce } = response.data.reply;
      const digest = md5(`${username}:${realm}:${password}`);
      const partial_ha2 = md5(`GET:`);
      const simplified_ha2 = md5(`${digest}:${nonce}:${partial_ha2}`);
      const authKey = btoa(`${username}:${nonce}:${simplified_ha2}`);
      generateVideoUrl(authKey, deviceId, import.meta.env.VITE_APP_SERVER_NX_CLOUD_URL);
    } catch (error) {
      console.error('Error generating key:', error);
    }
  };

  const generateVideoUrl = (authKey, deviceId, serverAddress) => {
    const cameraURL = `${serverAddress}/hls/${deviceId}.m3u8?lo&auth=${authKey}`;
    initPlayer(cameraURL);
  };

  const initPlayer = (cameraURL) => {
    const video = document.getElementById('video');
    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(cameraURL);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play();
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        if (data.type === 'networkError') {
          if (data.details === 'manifestLoadError' || data.details === 'levelLoadError') {
            setShowPopup(true);
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = cameraURL;
      video.addEventListener('loadedmetadata', () => {
        video.play();
      });
    } else {
      console.error('HLS.js is not supported in this browser.');
    }
  };


  const { site_name, device_name, description, owner_device, name, owner_tel, is_active } = deviceDetail[0]
  const strDeviceOwn = (rowData) => {
    const nameDevice = (state.enumDeviceOwner?.find((e) => rowData == e.id) || {}).name
    return nameDevice
  }
  const sessionClass = "p-4 pt-0 bg-gray-100"
  return (
    <>
      {showPopup && <CertificateErrorPopup onClose={() => setShowPopup(false)} />}
      <Box sx={{ maxWidth: "100%" }}>
        <div className={!props.SESSION ? sessionClass : ""}>
          {!props.SESSION ? (
            <div className="flex justify-content-end">
              <Link to="/login">
                <Button label="login" className="h-2rem" outlined />
              </Link>
            </div>
          ) : (
            ""
          )}
          <Grid container spacing={2}>
            <Grid item sm={12} md={6} lg={4}>
              <CustomPaper>
                <CardContent>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      maxHeight: "100%",
                    }}
                  >
                    <StyledText>จำนวน site โครงการทั้งหมด</StyledText>
                    <Typography sx={{ fontSize: 13, marginTop: "0.2rem" }} color="text.secondary">
                      {formattedDate}AM
                    </Typography>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginLeft: "2rem",
                      maxHeight: "100%",
                    }}
                  >
                    <StyledBox>
                      <StyledNum>{state.siteData?.length}</StyledNum>
                      <StyledText>โครงการ</StyledText>
                    </StyledBox>
                    <Typography>
                      <img src={Location} style={{ width: "23%", height: "100%" }} />
                    </Typography>
                  </div>
                </CardContent>
              </CustomPaper>
            </Grid>
            <Grid item sm={12} md={6} lg={4}>
              <CustomPaper sx={{ minHeight: "100%" }}>
                <CardContent sx={{ hieght: "100%", width: "100%" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <StyledText>จำนวนกล้องทั้งหมด</StyledText>
                    <Typography sx={{ fontSize: 13, marginTop: "0.2rem" }} color="text.secondary">
                      {formattedDate}AM
                    </Typography>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginLeft: "2rem",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <StyledNum>{state.deviceData.length}</StyledNum>
                      <StyledText>กล้อง</StyledText>
                    </div>
                    <Typography>
                      <img src={cctv} style={{ width: "20%", height: "100%" }} />
                    </Typography>
                  </div>
                </CardContent>
              </CustomPaper>
            </Grid>
            <Grid item sm={12} md={12} lg={4}>
              <CustomPaper sx={{ minHeight: "100%" }}>
                <CardContent sx={{ width: "100%", height: "100%" }}>
                  <div className="max-w-full" style={{ display: "flex", justifyContent: "space-between" }}>
                    <StyledText>กล้อง online</StyledText>
                    <StyledText>กล้อง offline</StyledText>
                  </div>
                  <div style={{ display: "flex", minWidth: "100%" }}>
                    <StyledBox>
                      <img src={cctv_online} style={{ width: "34%", height: "100%" }} />
                      <StyledNum>{state.deviceData.filter((item) => item.is_active === 1).length}</StyledNum>
                    </StyledBox>
                    <StyledBox>
                      <img src={cctv_offline} style={{ width: "34%", height: "100%" }} />
                      <StyledNum>{state.deviceData.filter((item) => item.is_active === 0).length}</StyledNum>
                    </StyledBox>
                  </div>
                </CardContent>
              </CustomPaper>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={4}>
              <CustomPaper style={{ minWidth: "100%", minHeight: "100%" }}>
                <Typography variant="h6" sx={{ fontWeight: "bold" }}>
                  ภาพมุมกล้อง
                </Typography>
                <video className="h-20rem w-full" id="video" controls></video>
                <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                  ข้อมูลกล้อง
                </Typography>
                <div className="flex justify-content-between">
                  <div className="flex flex-column">
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      ชื่อไซต์:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      ชื่อกล้อง:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      เจ้าของกล้อง:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      ผู้ติดต่อในพื้นพี่:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      ข้อมูลการติดต่อ:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      สถานะกล้อง:
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      รายละเอียด:
                    </Typography>
                  </div>
                  <div className="flex flex-column">
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {site_name}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {device_name}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {strDeviceOwn(owner_device)}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {name}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {owner_tel}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {is_active === 1 ? "ใช้งาน" : "ไม่ใช้งาน"}
                    </Typography>
                    <Typography variant="h7" sx={{ fontWeight: "bold", textAlign: "start" }}>
                      {description}
                    </Typography>
                  </div>
                </div>
              </CustomPaper>
            </Grid>
            <Grid item xs={12} sm={12} md={12} lg={8}>
              <CustomPaper className="flex flex-wrap flex-column gap-3    md:flex-row sm:flex-column ">
                <Dropdown
                  value={parseInt(state.ampuhure_id)}
                  className="lg:max-w-10rem md:max-w-5rem sm:w-full w-full h-2rem align-items-center"
                  onChange={(e) => {
                    onselectedAmphure(e)
                  }}
                  optionValue="id"
                  options={state.ampuhures}
                  optionLabel="name_th"
                  placeholder="เลือกอำเภอ"
                  filter
                />
                <Dropdown
                  value={state.site_id}
                  className=" w-full lg:max-w-10rem md:max-w-5rem sm:w-full h-2rem align-items-center"
                  onChange={(e) => {
                    onselectedSite(e)
                  }}
                  optionValue="site_table_uuid"
                  options={state.siteData}
                  disabled={!state.ampuhure_id}
                  optionLabel="site_name"
                  placeholder="เลือกไซต์"
                  filter
                />
                <Dropdown
                  value={state.device_table_uuid}
                  className=" w-full lg:max-w-10rem md:max-w-5rem sm:w-full h-2rem align-items-center"
                  onChange={(e) => {
                    setState({ ...state, device_table_uuid: e.target.value })
                    // onSelectedSubDistrict(e.target.value);
                  }}
                  optionValue="device_table_uuid"
                  options={state.deviceData}
                  optionLabel="device_name"
                  disabled={!state.site_id}
                  placeholder="เลือกกล้อง"
                  filter
                />
                <Button className="max-w-6rem h-2rem" outlined label="ค้นหา" onClick={_onsubmit} />
              </CustomPaper>
              <CustomPaper>
                <StyledMapDash>
                  <Map google={props.google} zoom={14} initialCenter={state.defaultCenter} center={state.markerPosition}>
                    {filteredDeviceData.map((device) => {
                      const latitude = parseFloat(device.latitude)
                      const longitude = parseFloat(device.longitude)

                      return (
                        <Marker
                          key={device.device_table_uuid}
                          position={{
                            lat: latitude,
                            lng: longitude,
                          }}
                          icon={{
                            url: device.is_active === 1 ? cctv_online : cctv_offline,
                            scaledSize: new window.google.maps.Size(40, 40),
                          }}
                          title={device.device_name}
                          onClick={() => {
                            setDeviceDetail(state.deviceDataDevice.filter((item) => item.device_table_uuid == device.device_table_uuid))
                            generateKey(state.deviceDataDevice.filter((item) => item.device_table_uuid == device.device_table_uuid))
                          }}
                        />
                      )
                    })}
                  </Map>
                </StyledMapDash>
              </CustomPaper>
            </Grid>
          </Grid>
        </div>
      </Box>
    </>
  )
}

export default GoogleApiWrapper({
  apiKey: GLOBAL.API.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
})(Dashboard)
