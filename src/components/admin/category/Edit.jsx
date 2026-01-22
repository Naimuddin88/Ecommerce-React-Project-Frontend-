import React, { useState, useEffect } from 'react'
import LeftSide from '../../common/LeftSide'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Layout from '../../common/Layout'
import { adminToken, apiUrl } from '../../common/http'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'

const Edit = () => {
    const [disable, setDisable] = useState(false);
        const [category, setCategory] = useState();

      const navigate = useNavigate();
      const params = useParams();
      const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
      } = useForm();

      useEffect(() => {
        const fetchCategory = async () => {
          setDisable(true);
          try {
            const res = await fetch(`${apiUrl}/categories/${params.id}`, {
              method: 'GET',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${adminToken()}`
              },
            });

            const result = await res.json();
            setDisable(false);

            if (result.status == 200) {
              setCategory(result.data);
              reset({
                name: result.data.name,
                status: result.data.status
              });
            } else {
              toast.error(result.message || 'Something went wrong');
            }
          } catch (err) {
            setDisable(false);
            console.error(err);
            toast.error('Network or server error');
          }
        };

        if (params?.id) {
          fetchCategory();
        }
      }, [params.id, reset]);

      const saveCategory = async (data) => {
        setDisable(true);
    try {
      const res = await fetch(`${apiUrl}/categories/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      setDisable(false);

      if (result.status == 200) {
        toast.success(result.message || 'Category created');
        navigate('/admin/categories');
      } else {
        toast.error(result.message || 'Something went wrong');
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
            <h4 className="h4 pb-0 mb-0">Categories / Edit</h4>
            <Link to="/admin/categories" className="btn btn-primary">Back</Link>
          </div>
          <div className="col-md-3">
            <LeftSide />
          </div>

          <div className="col-md-9">
                <form onSubmit={handleSubmit(saveCategory)}>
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
             type="submit" className="btn btn-primary mt-3">Update</button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Edit
