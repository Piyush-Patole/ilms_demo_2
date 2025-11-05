import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Grid,
  Button,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Divider,
  Snackbar,
  Alert,
  CircularProgress,
  Breadcrumbs,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  LinearProgress,
} from '@mui/material';
import { MaterialsAPI } from '../services/APIService';
import MaterialDetailCard from './MaterialDetailCard';
import FileUploader from './FileUploader';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

const Section = ({ title, children }) => (
  <Box sx={{ mb: 2 }}>
    <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{title}</Typography>
    <Paper variant="outlined" sx={{ p: 2 }}>{children}</Paper>
  </Box>
);

export default function MaterialForm() {
  const { code } = useParams();
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [material, setMaterial] = useState(null);
  const [images, setImages] = useState([]);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});
  const [toast, setToast] = useState({ open: false, msg: '', sev: 'success' });
  const [bomForm, setBomForm] = useState({ productVariant: '', quantity: 1, reference: '', productionType: '' });
  const [bomAdd, setBomAdd] = useState({ material: '', uom: '', qty: 1 });
  const [bomItems, setBomItems] = useState([]);
  const [supplier, setSupplier] = useState({ name: '', contact: '', city: '', state: '', country: '', leadTime: '' });
  const [yards, setYards] = useState([
    { id: 'Yard A', humidity: 48, temperature: 26, stock: 3400, capacity: 10000 },
    { id: 'Yard B', humidity: 52, temperature: 28, stock: 7200, capacity: 12000 },
    { id: 'Yard C', humidity: 45, temperature: 25, stock: 1800, capacity: 8000 },
  ]);

  const load = async () => {
    setLoading(true);
    try {
      const m = await MaterialsAPI.get(code);
      setMaterial(m);
      setForm({ ...m });
      try {
        const imgs = await MaterialsAPI.images(code);
        setImages(imgs);
      } catch { setImages([]); }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [code]);

  const onChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [field]: value }));
  };

  const save = async () => {
    try {
      await MaterialsAPI.update(code, form);
      setToast({ open: true, msg: 'Saved', sev: 'success' });
      setEdit(false);
      await load();
    } catch (e) {
      setToast({ open: true, msg: e?.response?.data?.message || 'Save failed', sev: 'error' });
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>;
  if (!material) return <Typography>Material not found</Typography>;

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Breadcrumbs>
          <Typography color="text.secondary">Home</Typography>
          <Typography color="text.secondary">Material Classification</Typography>
          <Typography color="text.primary">{material.materialName}</Typography>
        </Breadcrumbs>
      </Box>
      <Tabs value={tab} onChange={(_, v)=> setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Material Details" />
        <Tab label="Bill Of Material" />
        <Tab label="Storage Location" />
        <Tab label="Supplier Details" />
      </Tabs>

      {tab === 0 && (
        <Box>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mb: 1 }}>
                {!edit ? (
                  <Button variant="outlined" onClick={()=> setEdit(true)}>Edit</Button>
                ) : (
                  <>
                    <Button variant="contained" onClick={save}>Save</Button>
                    <Button variant="text" onClick={()=> { setEdit(false); setForm(material); }}>Cancel</Button>
                  </>
                )}
              </Box>
            </Grid>

            {!edit && (
              <Grid item xs={12}>
                <MaterialDetailCard material={material} images={images} />
              </Grid>
            )}

            {edit && (
              <>
            <Grid item xs={12} md={6}>
              <Section title="General Info">
                <Grid container spacing={2}>
                  <Grid item xs={6}><TextField label="Code" fullWidth size="small" value={form.materialCode || ''} onChange={onChange('materialCode')} disabled /></Grid>
                  <Grid item xs={6}><TextField label="Name" fullWidth size="small" value={form.materialName || ''} onChange={onChange('materialName')} disabled={!edit} /></Grid>
                  <Grid item xs={12}><TextField label="Description" fullWidth size="small" value={form.description || ''} onChange={onChange('description')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="SKU" fullWidth size="small" value={form.sku || ''} onChange={onChange('sku')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="Country of Origin" fullWidth size="small" value={form.countryOfOrigin || ''} onChange={onChange('countryOfOrigin')} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Classification">
                <Grid container spacing={2}>
                  <Grid item xs={6}><TextField label="Type" fullWidth size="small" value={form.type || ''} onChange={onChange('type')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="Class" fullWidth size="small" value={form.materialClass || ''} onChange={onChange('materialClass')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="Group" fullWidth size="small" value={form.materialGroup || ''} onChange={onChange('materialGroup')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="GS1 Category Code" fullWidth size="small" value={form.gs1CategoryCode || ''} onChange={onChange('gs1CategoryCode')} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Compliance & Safety">
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControlLabel control={<Checkbox checked={!!form.isFragile} onChange={onChange('isFragile')} disabled={!edit} />} label="Fragile" />
                    <FormControlLabel control={<Checkbox checked={!!form.isEnvSensitive} onChange={onChange('isEnvSensitive')} disabled={!edit} />} label="Environment Sensitive" />
                    <FormControlLabel control={<Checkbox checked={!!form.isHighValue} onChange={onChange('isHighValue')} disabled={!edit} />} label="High Value" />
                  </Grid>
                  <Grid item xs={12}><TextField label="Hazardous Class" fullWidth size="small" value={form?.handlingParameter?.hazardousClass || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), hazardousClass: e.target.value}}))} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Serialization & Batch">
                <Grid container spacing={2}>
                  <Grid item xs={6}><FormControlLabel control={<Checkbox checked={!!form.isBatchManaged} onChange={onChange('isBatchManaged')} disabled={!edit} />} label="Batch Managed" /></Grid>
                  <Grid item xs={6}><FormControlLabel control={<Checkbox checked={!!form.isSerialized} onChange={onChange('isSerialized')} disabled={!edit} />} label="Serialized" /></Grid>
                  <Grid item xs={12}><TextField label="EPC Format" fullWidth size="small" value={form?.handlingParameter?.epcFormat || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), epcFormat: e.target.value}}))} disabled={!edit} /></Grid>
                </Grid>
              </Section>
            </Grid>

            <Grid item xs={12} md={6}>
              <Section title="Dimensions & Weight">
                <Grid container spacing={2}>
                  <Grid item xs={4}><TextField label="Base UOM" fullWidth size="small" value={form.baseUOM || ''} onChange={onChange('baseUOM')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField type="number" label="Net Weight (kg)" fullWidth size="small" value={form.netWeightKg || ''} onChange={onChange('netWeightKg')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField label="Dimensions (LxWxH)" fullWidth size="small" value={form.dimensionsMM || ''} onChange={onChange('dimensionsMM')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField label="Trade UOM" fullWidth size="small" value={form.tradeUOM || ''} onChange={onChange('tradeUOM')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField type="number" label="Trade Weight (kg)" fullWidth size="small" value={form.tradeWeightKg || ''} onChange={onChange('tradeWeightKg')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField label="Trade Dimensions" fullWidth size="small" value={form.tradeDimensionsMM || ''} onChange={onChange('tradeDimensionsMM')} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Storage & Handling">
                <Grid container spacing={2}>
                  <Grid item xs={4}><TextField type="number" label="Shelf Life (days)" fullWidth size="small" value={form.shelfLifeDays || ''} onChange={onChange('shelfLifeDays')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField label="Storage Type" fullWidth size="small" value={form.storageType || ''} onChange={onChange('storageType')} disabled={!edit} /></Grid>
                  <Grid item xs={4}><TextField label="Procurement Type" fullWidth size="small" value={form.procurementType || ''} onChange={onChange('procurementType')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField type="number" label="Temp Min (°C)" fullWidth size="small" value={form?.handlingParameter?.temperatureMin || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), temperatureMin: Number(e.target.value)}}))} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField type="number" label="Temp Max (°C)" fullWidth size="small" value={form?.handlingParameter?.temperatureMax || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), temperatureMax: Number(e.target.value)}}))} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField type="number" label="Humidity Min (%)" fullWidth size="small" value={form?.handlingParameter?.humidityMin || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), humidityMin: Number(e.target.value)}}))} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField type="number" label="Humidity Max (%)" fullWidth size="small" value={form?.handlingParameter?.humidityMax || ''} onChange={(e)=> setForm(f=> ({...f, handlingParameter: {...(f.handlingParameter||{}), humidityMax: Number(e.target.value)}}))} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Integration">
                <Grid container spacing={2}>
                  <Grid item xs={6}><TextField label="External ERP Code" fullWidth size="small" value={form.externalERPCode || ''} onChange={onChange('externalERPCode')} disabled={!edit} /></Grid>
                  <Grid item xs={6}><TextField label="Packaging Material Code" fullWidth size="small" value={form.packagingMaterialCode || ''} onChange={onChange('packagingMaterialCode')} disabled={!edit} /></Grid>
                </Grid>
              </Section>

              <Section title="Attachments">
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                  <FileUploader accept="image/*" onUpload={(file)=> MaterialsAPI.uploadImage(code, file)} />
                  <FileUploader accept="application/pdf" onUpload={(file)=> MaterialsAPI.uploadDocument(code, file, 'Technical')} />
                </Box>
              </Section>
            </Grid>
              </>
            )}
          </Grid>
        </Box>
      )}

      {tab !== 0 && (
        <>
          {tab === 1 && (
            <Box>
              <Grid container spacing={3}>
                <Grid item xs={12} md={5}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Material Configuration</Typography>
                  <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
                    <Grid container spacing={2}>
                      <Grid item xs={12}><TextField label="Product" fullWidth size="small" value={material.materialName || ''} disabled /></Grid>
                      <Grid item xs={12}><TextField label="Variant" fullWidth size="small" value={bomForm.productVariant} onChange={(e)=> setBomForm(f=> ({...f, productVariant: e.target.value}))} /></Grid>
                      <Grid item xs={6}><TextField type="number" label="Quantity" fullWidth size="small" value={bomForm.quantity} onChange={(e)=> setBomForm(f=> ({...f, quantity: Number(e.target.value)}))} /></Grid>
                      <Grid item xs={6}><TextField label="Reference" fullWidth size="small" value={bomForm.reference} onChange={(e)=> setBomForm(f=> ({...f, reference: e.target.value}))} /></Grid>
                      <Grid item xs={12}>
                        <FormControl fullWidth size="small">
                          <InputLabel>Production Type</InputLabel>
                          <Select label="Production Type" value={bomForm.productionType} onChange={(e)=> setBomForm(f=> ({...f, productionType: e.target.value}))}>
                            <MenuItem value="Assemble">Assemble</MenuItem>
                            <MenuItem value="Blend">Blend</MenuItem>
                            <MenuItem value="Manufacture">Manufacture</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Paper>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Add Materials</Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} md={6}>
                        <TextField label="Raw Material" placeholder="Select material" fullWidth size="small" value={bomAdd.material} onChange={(e)=> setBomAdd(v=> ({...v, material: e.target.value}))} />
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <TextField label="UOM" fullWidth size="small" value={bomAdd.uom} onChange={(e)=> setBomAdd(v=> ({...v, uom: e.target.value}))} />
                      </Grid>
                      <Grid item xs={6} md={3}>
                        <TextField type="number" label="Qty" fullWidth size="small" value={bomAdd.qty} onChange={(e)=> setBomAdd(v=> ({...v, qty: Number(e.target.value)}))} />
                      </Grid>
                      <Grid item xs={12}>
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <Button variant="contained" onClick={()=> { if (bomAdd.material) { setBomItems(items=> [...items, { id: Date.now(), ...bomAdd }]); setBomAdd({ material: '', uom: '', qty: 1 }); } }}>Add</Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={7}>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>Raw Materials</Typography>
                  <Paper variant="outlined" sx={{ p: 0 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Material</TableCell>
                          <TableCell>UOM</TableCell>
                          <TableCell>Quantity</TableCell>
                          <TableCell align="right">Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {bomItems.map((it)=> (
                          <TableRow key={it.id} hover>
                            <TableCell>{it.material}</TableCell>
                            <TableCell>{it.uom}</TableCell>
                            <TableCell>{it.qty}</TableCell>
                            <TableCell align="right">
                              <IconButton size="small"><EditIcon fontSize="small" /></IconButton>
                              <IconButton size="small" onClick={()=> setBomItems(items=> items.filter(x=> x.id!==it.id))}><DeleteIcon fontSize="small" /></IconButton>
                            </TableCell>
                          </TableRow>
                        ))}
                        {bomItems.length===0 && (
                          <TableRow>
                            <TableCell colSpan={4} align="center"><Typography color="text.secondary">No materials added</Typography></TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                    <Button color="error">Cancel</Button>
                    <Button variant="contained">Save</Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
          {tab === 2 && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>{material.materialName} (Storage Location)</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'primary.main', borderRadius: '2px' }} />
                    <Typography variant="body2">Total Capacity</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'success.main', borderRadius: '2px' }} />
                    <Typography variant="body2">Stock Available</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 12, height: 12, bgcolor: 'warning.main', borderRadius: '2px' }} />
                    <Typography variant="body2">Reorder</Typography>
                  </Box>
                </Box>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                  <InputLabel>All Operation Points</InputLabel>
                  <Select label="All Operation Points" value={'All'} onChange={()=>{}}>
                    <MenuItem value={'All'}>All</MenuItem>
                    <MenuItem value={'Plant 1'}>Plant 1</MenuItem>
                    <MenuItem value={'Plant 2'}>Plant 2</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Grid container spacing={2}>
                {yards.map(y=> {
                  const pct = Math.min(100, Math.round((y.stock / y.capacity) * 100));
                  return (
                    <Grid key={y.id} item xs={12} md={4}>
                      <Paper variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>{y.id}</Typography>
                        <Grid container spacing={1} sx={{ mb: 2 }}>
                          <Grid item xs={6}><Typography variant="body2">Humidity: {y.humidity}%</Typography></Grid>
                          <Grid item xs={6}><Typography variant="body2">Temperature: {y.temperature}°C</Typography></Grid>
                        </Grid>
                        <Box sx={{ mb: 1 }}>
                          <LinearProgress variant="determinate" value={pct} sx={{ height: 10, borderRadius: 5 }} />
                        </Box>
                        <Typography variant="body2">{y.stock}/{y.capacity} capacity</Typography>
                      </Paper>
                    </Grid>
                  );
                })}
              </Grid>
            </Box>
          )}
          {tab === 3 && (
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Supplier Details</Typography>
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                      <LocalShippingIcon color="primary" sx={{ fontSize: 96 }} />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={9}>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}><TextField label="Supplier Name" fullWidth size="small" value={supplier.name} onChange={(e)=> setSupplier(s=> ({...s, name: e.target.value}))} /></Grid>
                      <Grid item xs={12} md={6}><TextField label="Contact Details" fullWidth size="small" value={supplier.contact} onChange={(e)=> setSupplier(s=> ({...s, contact: e.target.value}))} /></Grid>
                      <Grid item xs={12} md={4}><TextField label="City" fullWidth size="small" value={supplier.city} onChange={(e)=> setSupplier(s=> ({...s, city: e.target.value}))} /></Grid>
                      <Grid item xs={12} md={4}><TextField label="State" fullWidth size="small" value={supplier.state} onChange={(e)=> setSupplier(s=> ({...s, state: e.target.value}))} /></Grid>
                      <Grid item xs={12} md={4}><TextField label="Country" fullWidth size="small" value={supplier.country} onChange={(e)=> setSupplier(s=> ({...s, country: e.target.value}))} /></Grid>
                      <Grid item xs={12} md={4}><TextField label="Lead Time" placeholder="5 days" fullWidth size="small" value={supplier.leadTime} onChange={(e)=> setSupplier(s=> ({...s, leadTime: e.target.value}))} /></Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Paper>
            </Box>
          )}
        </>
      )}

      <Snackbar open={toast.open} autoHideDuration={3000} onClose={()=> setToast(t=> ({...t, open:false}))}>
        <Alert severity={toast.sev} sx={{ width: '100%' }}>{toast.msg}</Alert>
      </Snackbar>
    </Box>
  );
}
