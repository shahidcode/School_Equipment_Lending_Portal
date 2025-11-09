import { useState, useEffect } from "react";
import {
  Typography,
  Container,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";
import api from "../api";
import Navbar from "../components/Navbar";

export default function Equipment() {
  const [equipment, setEquipment] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", category: "", condition: "", quantity: 1 });
  const [editMode, setEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [alert, setAlert] = useState({ open: false, message: "", severity: "success" });
  const [requestItem, setRequestItem] = useState(null);
  const [requestOpen, setRequestOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("token");

  const fetchEquipment = async () => {
    try {
      const res = await api.get("/equipment", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEquipment(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const handleSave = async () => {
    try {
      if (editMode) {
        await api.put(`/equipment/${currentId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAlert({ open: true, message: "Equipment updated!", severity: "success" });
      } else {
        await api.post("/equipment", form, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAlert({ open: true, message: "Equipment added!", severity: "success" });
      }

      setOpen(false);
      setForm({ name: "", category: "", condition: "", quantity: 1 });
      setEditMode(false);
      setCurrentId(null);
      fetchEquipment();
    } catch (err) {
      setAlert({
        open: true,
        message: err.response?.data?.error || "Operation failed",
        severity: "error",
      });
    }
  };

  const handleEdit = (item) => {
    setForm({
      name: item.name,
      category: item.category,
      condition: item.condition,
      quantity: item.quantity,
    });
    setCurrentId(item.id);
    setEditMode(true);
    setOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/equipment/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAlert({ open: true, message: "Equipment deleted!", severity: "success" });
      fetchEquipment();
    } catch (err) {
      setAlert({
        open: true,
        message: err.response?.data?.error || "Delete failed",
        severity: "error",
      });
    }
  };

  const handleRequest = (item) => {
    setRequestItem(item);
    setRequestOpen(true);
  };

  const handleSubmitRequest = async () => {
    try {
      await api.post(
        "/borrow",
        { equipment_id: requestItem.id, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAlert({ open: true, message: "Request submitted!", severity: "success" });
      setRequestOpen(false);
      setRequestItem(null);
      fetchEquipment();
    } catch (err) {
      setAlert({
        open: true,
        message: err.response?.data?.error || "Request failed",
        severity: "error",
      });
    }
  };

  const handleCloseAlert = () => setAlert({ ...alert, open: false });

  return (
    <>
      <Navbar />
      <Container sx={{ mt: 5 }}>
        <Typography variant="h5" gutterBottom>
          Equipment List
        </Typography>

        {user.role === "admin" && (
          <Button
            variant="contained"
            onClick={() => {
              setForm({ name: "", category: "", condition: "", quantity: 1 });
              setEditMode(false);
              setOpen(true);
            }}
          >
            Add Equipment
          </Button>
        )}

        <TableContainer component={Paper} sx={{ mt: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Condition</TableCell>
                <TableCell>Quantity</TableCell>
                {user.role === "admin" && <TableCell>Actions</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {equipment.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>{item.id}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.category}</TableCell>
                  <TableCell>{item.condition}</TableCell>
                  <TableCell>{item.quantity}</TableCell>

                  {user.role === "admin" && (
                    <TableCell>
                      <Button
                        size="small"
                        color="primary"
                        onClick={() => handleEdit(item)}
                        sx={{ textTransform: "none" }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => handleDelete(item.id)}
                        sx={{ textTransform: "none", ml: 1 }}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Add/Edit Dialog */}
        <Dialog open={open} onClose={() => setOpen(false)}>
          <DialogTitle>{editMode ? "Edit Equipment" : "Add Equipment"}</DialogTitle>
          <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <TextField
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <TextField
              label="Condition"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
            />
            <TextField
              label="Quantity"
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} variant="contained">
              {editMode ? "Update" : "Add"}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Borrow Request Dialog */}
        <Dialog open={requestOpen} onClose={() => setRequestOpen(false)}>
          <DialogTitle>Request Equipment</DialogTitle>
          <DialogContent>
            <Typography sx={{ mt: 1 }}>
              Do you want to request <b>{requestItem?.name}</b>?
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setRequestOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmitRequest}>
              Confirm
            </Button>
          </DialogActions>
        </Dialog>

        <Snackbar
          open={alert.open}
          autoHideDuration={2000}
          onClose={handleCloseAlert}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert severity={alert.severity} onClose={handleCloseAlert} sx={{ width: "100%" }}>
            {alert.message}
          </Alert>
        </Snackbar>
      </Container>
    </>
  );
}
