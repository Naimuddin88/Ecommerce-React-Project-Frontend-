import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Layout from '../../common/Layout'
import LeftSide from '../../common/LeftSide'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { adminToken, apiUrl } from '../../common/http'
import { toast } from 'react-toastify'

const Create = () => {

  const [disable, setDisable] = useState(false);
  const navigate = useNavigate();

  const {
          register,
          handleSubmit,
          watch,
          formState: { errors },
      } = useForm();

      const saveBrand = async (data) => {
        setDisable(true);
    try {
      const url = `${apiUrl}/brands`;
      console.debug('POST', url, data);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
        body: JSON.stringify(data)
      });

      let result = null;
      try {
        result = await res.json();
      } catch (e) {
        const text = await res.text();
        console.error('Non-JSON response', res.status, text);
        setDisable(false);
        toast.error(`Server error: ${res.status}`);
        return;
      }

      setDisable(false);

      // treat any successful 2xx response as success; backend may return 201
      if (res.ok && (result.status == 200 || result.status == 201)) {
        toast.success(result.message || 'Brand created');
        navigate('/admin/brands');
      } else if (res.ok) {
        // fallback: res.ok but unexpected status code in body
        toast.success(result.message || 'Operation succeeded');
        navigate('/admin/brands');
      } else {
        console.error('API error', res.status, result);
        toast.error(result.message || `Error: ${res.status}`);
      }
    } catch (err) {
      setDisable(false);
      console.error(err);
      toast.error('Network or server error');
    }
  }

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Brands / Create</h4>
            <Link to="/admin/brands" className="btn btn-primary">Back</Link>
          </div>
          <div className="col-md-3">
            <LeftSide />
          </div>

          <div className="col-md-9">
          
                  <form onSubmit={handleSubmit(saveBrand)}>
            <div className="card shadow">
              <div className="card-body p-4">
                  <div className="mb-3">
                      <label htmlFor="name" className="form-label" >Name</label>
                      <input
                      {
                        ...register("name", { 
                          required: 'Name is required' })
                      }
                       type="text"
                        className={`form-control ${errors.name && 'is-invalid'}`} 
                        id="name" placeholder="Name"/>
                       {
                        errors.name && 
                        <p className="invalid-feedback">{errors.name?.message}</p>
                       }
                  </div>

                  <div className="mb-3">
                      <label htmlFor="status" className="form-label">Status</label>
                      <select 
                       {
                        ...register("status", { 
                          required: 'Status is required' })
                      }
                      className={`form-select ${errors.status && 'is-invalid'}`}>
                        <option value="">Select a Status</option>
                          <option value="1">Active</option>
                          <option value="0">Inactive</option>
                      </select>
                      {
                        errors.status && 
                        <p className="invalid-feedback">{errors.status?.message}</p>
                      }
                  </div>

              </div>
            </div>

            <button
            disabled={disable}
             type="submit" className="btn btn-primary mt-3">Create</button>
            </form>
           
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Create
