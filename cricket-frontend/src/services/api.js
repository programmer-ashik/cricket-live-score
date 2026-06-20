import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});
export const createMatch = (data) => API.post("/matches/create", data);

export const getMatches = () => API.get("/matches");

export const getMatchById = (id) => API.get(`/matches/${id}`);

export const deleteMatch = (id) => API.delete(`/matches/${id}`);

export default API;
