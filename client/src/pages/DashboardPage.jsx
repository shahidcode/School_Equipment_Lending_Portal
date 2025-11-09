import { useState, useEffect } from "react";
import {
  Typography,
  Container,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import api from "../api";
import BorrowRequestForm from "../components/BorrowRequestForm";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const [equipment, setEquipment] = useState([]);
  const [category, setCategory] = useState("");
  const [available, setAvailable] = useState("");
  const [search, setSearch] = useState("");
  const [allEquipment, setAllEquipment] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [open, setOpen] = useState(false);

  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const fetchAllEquipment = async () => {
    try {
      const res = await api.get("/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAllEquipment(res.data);
      setEquipment(res.data);
    } catch (err) {
      console.error("Failed to fetch all equipment:", err);
    }
  };

  const fetchFilteredEquipment = async () => {
    try {
      const params = new URLSearchParams();
      if (category) params.append("category", category);
      if (available) params.append("available", available);

      const res = await api.get(`/dashboard?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAllEquipment(res.data);

      const q = search.trim().toLowerCase();
      if (q) {
        setEquipment(res.data.filter((it) => it.name && it.name.toLowerCase().includes(q)));
      } else {
        setEquipment(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (category || available) {
      fetchFilteredEquipment();
    } else {
      fetchAllEquipment();
    }

  }, [category, available]);

  const handleSearch = () => {
    const q = search.trim().toLowerCase();

    if (!q) {
      setEquipment(allEquipment);
      return;
    }
    setEquipment(allEquipment.filter((it) => it.name && it.name.toLowerCase().includes(q)));
  };

  const handleReset = () => {
    setCategory("");
    setAvailable("");
    setSearch("");
    fetchAllEquipment();
  }

  const handleRequestClick = (item) => {
    setSelectedItem(item);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) {
      fetchAllEquipment();
    }
  }, [open]);

  return (
    <>
      <Navbar />
      <Container sx={{ mt: 5 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1.5rem",
            flexWrap: "wrap",
            gap: "1rem",
          }}
        >
          <Typography variant="h5">Equipment Dashboard</Typography>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Button variant="contained" disabled={user.role === "student"} onClick={() => navigate("/equipment")}>
              Manage Equipment
            </Button>
            <Button variant="outlined" onClick={() => navigate("/borrow")}>
              Requests
            </Button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: "1.5rem",
          }}
        >
          <TextField
            label="Search by Name"
            variant="outlined"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={category}
              label="Category"
              onChange={(e) => setCategory(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="Sports">Sports</MenuItem>
              <MenuItem value="Science">Science</MenuItem>
              <MenuItem value="Media">Media</MenuItem>
              <MenuItem value="Music">Music</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Availability</InputLabel>
            <Select
              value={available}
              label="Availability"
              onChange={(e) => setAvailable(e.target.value)}
            >
              <MenuItem value="">All</MenuItem>
              <MenuItem value="true">Available</MenuItem>
            </Select>
          </FormControl>

          <Button variant="contained" onClick={handleSearch}>
            Search
          </Button>

          <Button variant="outlined" onClick={() => handleReset()}>
            Reset
          </Button>
        </div>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><b>ID</b></TableCell>
                <TableCell><b>NAME</b></TableCell>
                <TableCell><b>CATEGORY</b></TableCell>
                <TableCell><b>CONDITION</b></TableCell>
                <TableCell><b>QTY</b></TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {equipment.map((item, index) => {
                const status = item.user_status;
                let buttonColor = "primary";
                let buttonLabel = "Request";
                let buttonDisabled = false;

                if (item.total_quantity < 1) {
                  buttonDisabled = true;
                  buttonLabel = "Unavailable";
                } else if (status === "PENDING") {
                  buttonColor = "warning";
                  buttonLabel = "Pending";
                  buttonDisabled = true;
                } else if (status === "APPROVED") {
                  buttonColor = "success";
                  buttonLabel = "Approved";
                  buttonDisabled = true;
                } 

                return (
                  <TableRow key={item.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>{item.condition}</TableCell>
                    <TableCell>{item.total_quantity}</TableCell>
                    <TableCell>
                      {(user.role !== "admin" && user.role !== "staff") && (
                        <Button
                          variant="contained"
                          size="small"
                          color={buttonColor}
                          disabled={buttonDisabled}
                          sx={{
                            bgcolor: status === "PENDING" ? "#FFC107"
                              : status === "APPROVED" ? "#4CAF50"
                                  : "#1976d2",
                            color: "white",
                            "&.Mui-disabled": {
                              bgcolor: status === "PENDING" ? "#FFC107"
                                : status === "APPROVED" ? "#4CAF50"

                                    : "#bebebeff",
                              color: "white",
                            }
                          }}
                          onClick={() => handleRequestClick(item)}
                        >
                          {buttonLabel}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>


          </Table>
        </TableContainer>

        {selectedItem && (
          <BorrowRequestForm
            open={open}
            onClose={() => setOpen(false)}
            equipment={selectedItem}
            onSuccess={fetchAllEquipment}
          />
        )}

      </Container>
    </>
  );
}
