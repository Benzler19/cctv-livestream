import { BaseFetch } from "../main-model"
export default class OwnerModel extends BaseFetch {
    getOwnerBy = (data) =>
    this.authFetch({
      url: "owner/getOwnerBy",
      method: "POST",
      body: JSON.stringify(data),
    })
    getOwnerById = (data) =>
    this.authFetch({
      url: "owner/getOwnerById",
      method: "POST",
      body: JSON.stringify(data),
    })
    updateOwnerById = (data) =>
    this.authFetch({
      url: "owner/updateOwnerById",
      method: "POST",
      body: JSON.stringify(data),
    })
    insertOwner = (data) =>
    this.authFetch({
      url: "owner/insertOwner",
      method: "POST",
      body: JSON.stringify(data),
    })
    deleteOwnerById = (data) =>
    this.authFetch({
      url: "owner/deleteOwnerById",
      method: "POST",
      body: JSON.stringify(data),
    })
}
