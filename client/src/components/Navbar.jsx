import {
  AppBar,
  rgbToHex,
  Toolbar,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";

export default function Navbar() {
    const user = JSON.parse(localStorage.getItem("user"));
    const navigate = useNavigate();

    return (
        <AppBar position="static" elevation={1} sx={{bgcolor:"rgba(52, 52, 52, 1)"}}>
            <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="h6" sx={{cursor:"pointer"}} onClick={() => navigate("/")}>EquipmentPortal</Typography>
                <Typography variant="body1">Hello, {user.name}</Typography>
            </Toolbar>
        </AppBar>
    )
}