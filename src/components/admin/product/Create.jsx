import React, { useEffect, useState, useRef, useMemo } from 'react'
import Layout from '../../common/Layout'
import LeftSide from '../../common/LeftSide'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { adminToken, apiUrl } from '../../common/http'
import JoditEditor from 'jodit-react';


const Create = ({ placeholder }) => {

  const editor = useRef(null);
  const [content, setContent] = useState('');
  const [disable, setDisable] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [galleryImage, setGalleryImage] = useState([]);
  const navigate = useNavigate();
  const [sizes, setSizes] = useState([]);
  const [sizesChecked, setSizesChecked] = useState([]);

  const config = useMemo(() => ({
    readonly: false, // all options from https://xdsoft.net/jodit/docs/,
    placeholder: placeholder || ''
  }),
    [placeholder]
  );

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm();

  const saveProduct = async (data) => {
  // include selected sizes and ensure gallery is an array of ids
  const formData = { ...data, description: content, gallery: gallery || [], sizes: sizesChecked || [] };
    console.debug('Saving product with payload:', formData);
    // return;
    setDisable(true);
    try {
      const res = await fetch(`${apiUrl}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
        body: JSON.stringify(formData)
      });

      let result = null;
      try {
        result = await res.json();
      } catch (e) {
        // if response is not JSON, capture text for debugging
        const text = await res.text().catch(() => '');
        console.error('Failed to parse JSON response from server:', text);
        setDisable(false);
        toast.error('Server returned an invalid response');
        return;
      }
      setDisable(false);
      if (result && result.status == 200) {
        toast.success(result.message || 'Product created');
        navigate('/admin/products');
      } else {
        // show server message if any
        toast.error(result.message || 'Something went wrong');
        const formErrors = result && result.errors ? result.errors : {};
        // guard against non-object errors
        if (formErrors && typeof formErrors === 'object' && Object.keys(formErrors).length > 0) {
          Object.keys(formErrors).forEach((field) => {
            setError(field, { message: formErrors[field][0] });
          })
        } else {
          console.warn('No structured form errors returned from server', result);
        }
      }
    } catch (err) {
      setDisable(false);
      console.error(err);
      toast.error('Network or server error');
    }
  }

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${apiUrl}/categories`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
      })

      const result = await res.json();
      if (result && result.status == 200) {
        setCategories(result.data || []);
      } else {
        toast.error(result.message || 'Failed to fetch categories');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network or server error');
    }
  }

  const fetchBrands = async () => {
    try {
      const res = await fetch(`${apiUrl}/brands`, {
        headers: {
          'Authorization': `Bearer ${adminToken()}`
        }
      });
      const result = await res.json();
      if (result.status == 200) {
        setBrands(result.data || []);
      } else {
        toast.error(result.message || 'Failed to fetch brands');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network or server error');
    }
  }

  const handleFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setDisable(true);

    try {
      const res = await fetch(`${apiUrl}/temp-images`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
        body: formData
      });

      const result = await res.json();
      if (result && result.status === 200 && result.data) {
        const id = result.data.id;
        const url = result.data.image_url;
        // update state immutably and keep arrays in sync by order
        setGallery(prev => [...prev, id]);
        setGalleryImage(prev => [...prev, url]);
      } else {
        toast.error(result.message || 'Failed to upload image');
      }
    } catch (err) {
      console.error('Image upload error', err);
      toast.error('Network or server error while uploading image');
    } finally {
      setDisable(false);
      if (e && e.target) e.target.value = "";
    }
  }

  const deleteImage = (imageUrl) => {
    // remove the image url and the corresponding id (same index)
    const idx = galleryImage.indexOf(imageUrl);
    if (idx === -1) return;

    setGalleryImage(prev => prev.filter((_, i) => i !== idx));
    setGallery(prev => prev.filter((_, i) => i !== idx));
  }

   const fetchSizes = async () => {
      const res = await fetch(`${apiUrl}/sizes`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${adminToken()}`
        }
      })
        .then(res => res.json())
        .then((result) => {
          setSizes(result.data);
        })
    }

  useEffect(() => {
    fetchCategories();
    fetchBrands();
    fetchSizes();
  }, []);

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Products / Create</h4>
            <Link to="/admin/products" className="btn btn-primary">Back</Link>
          </div>
          <div className="col-md-3">
            <LeftSide />
          </div>

          <div className="col-md-9">
            <form onSubmit={handleSubmit(saveProduct)}>
              <div className="card shadow">
                <div className="card-body p-4">
                  <div className="mb-3">
                    <label htmlFor="" className="form-label" >Title</label>
                    <input
                      {
                      ...register("title", {
                        required: 'Title is required'
                      })
                      }
                      type="text"
                      className={`form-control ${errors.title && 'is-invalid'}`}
                      id="title" placeholder="Title" />
                    {
                      errors.title &&
                      <p className="invalid-feedback">{errors.title?.message}</p>
                    }
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className='form-label' htmlFor="">Category</label>
                        <select
                          {
                          ...register("category", {
                            required: 'Select a Category'
                          })
                          }
                          className={`form-control ${errors.category && 'is-invalid'}`}>
                          <option value="">Select a Category</option>
                          {
                            categories && categories.map((category) => {
                              return (
                                <option key={category.id} value={category.id}>{category.name}</option>
                              )
                            })
                          }

                        </select>
                        {
                          errors.category &&
                          <p className="invalid-feedback">{errors.category?.message}</p>
                        }
                      </div>
                    </div>
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label className='form-label' htmlFor="">Brand</label>

                        <select
                          {
                          ...register("brand")
                          }
                          className='form-control'>
                          <option value="">Select a Brand</option>
                          {
                            brands && brands.map((brand) => {
                              return (
                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                              )
                            })
                          }
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="" className='form-label'>Short Description</label>
                    <textarea
                      {
                      ...register("short_description")
                      }
                      className='form-control' rows={3} placeholder='Short Description'></textarea>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="" className='form-label'>Description</label>
                    <JoditEditor
                      ref={editor}
                      value={content}
                      config={config}
                      tabIndex={1} // tabIndex of textarea
                      onBlur={newContent => setContent(newContent)} // preferred to use only this option to update the content for performance reasons
                    />
                  </div>

                  <h3 className="py-3 border-bottom mb-3">Pricing</h3>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="" className='form-label'>Price</label>
                        <input
                          {
                          ...register("price", {
                            required: 'Price is required'
                          })
                          }
                          className={`form-control ${errors.price && 'is-invalid'}`}
                          type="text" placeholder='Price' />
                        {
                          errors.price &&
                          <p className="invalid-feedback">{errors.price?.message}</p>
                        }
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="" className='form-label'>Compare Price</label>
                        <input
                          {
                          ...register("compare_price")
                          }
                          type="text" className='form-control' placeholder='Compare Price' />
                      </div>
                    </div>
                  </div>

                  <h3 className="py-3 border-bottom mb-3">Inventory</h3>
                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="" className='form-label'>SKU</label>
                        <input
                          {
                          ...register("sku", {
                            required: 'SKU is required'
                          })
                          }
                          className={`form-control ${errors.sku && 'is-invalid'}`}
                          type="text" placeholder='Sku' />
                        {
                          errors.sku &&
                          <p className="invalid-feedback">{errors.sku?.message}</p>
                        }
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="" className='form-label'>Barcode</label>
                        <input
                          {
                          ...register("barcode")
                          }
                          type="text" className='form-control' placeholder='Barcode' />
                      </div>
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="" className='form-label'>Qty</label>
                        <input
                          {
                          ...register("qty")
                          }
                          type="text" className={`form-control ${errors.qty && 'is-invalid'}`} placeholder='Qty' />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <div className="mb-3">
                        <label htmlFor="status" className="form-label">Status</label>
                        <select
                          {
                          ...register("status", {
                            required: 'Status is required'
                          })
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


                    <div className="mb-3">
                      <label htmlFor="status" className="form-label">Featured</label>
                      <select
                        {
                        ...register("is_featured", {
                          required: 'This field is required'
                        })
                        }
                        className={`form-select ${errors.is_featured && 'is-invalid'}`}>
                        <option value="1">Yes</option>
                        <option value="0">No</option>
                      </select>
                      {
                        errors.is_featured &&
                        <p className="invalid-feedback">{errors.is_featured?.message}</p>
                      }
                    </div>

                  </div>

                  <h3 className="py-3 border-bottom mb-3">Sizes</h3>
                  <div className='mb-3'>
                    {/* <label htmlFor="" className='form-label'>Sizes</label> */}

                    {
                      sizes && sizes.map((size) => {
                        return (
                          <div className="form-check-inline ps-2" key={`size-check-${size.id}`}>
                            <input
                              {
                              ...register("sizes")
                              }
                              checked={sizesChecked.includes(size.id)}
                              onChange={(e) => {
                                if (e.target.checked){
                                  setSizesChecked([...sizesChecked, size.id]);
                                } else {
                                  setSizesChecked(sizesChecked.filter(sid => size.id != sid));
                                }
                              }}
                              className="form-check-input" type="checkbox" value={size.id} id={`size-${size.id}`} />
                            <label className="form-check-label ps-2" htmlFor={`size-${size.id}`}>
                              {size.name}
                            </label>
                          </div>
                        )
                      })
                    }

                  </div>

                  <h3 className="py-3 border-bottom mb-3">Gallery</h3>
                  <div className="mb-3">
                    <label htmlFor="" className='form-label'>Image</label>
                    <input onChange={handleFile} type="file" className='form-control' />
                  </div>

                  <div className="mb-3">
                    <div className="row">
                      {
                        galleryImage && galleryImage.map((image, index) => {
                          return (
                            <div className="col-md-3 mb-3" key={`image-${index}`}>
                              <div className="card shadow-sm">
                                <img src={image} alt="Gallery" className="w-100" />
                              </div>
                               <button type="button" className="btn btn-danger mt-3 w-100" onClick={() => deleteImage(image)}>Remove</button>
                            </div>
                          )
                        })
                      }
                    </div>
                  </div>


                </div>
              </div>

              <button
                disabled={disable}
                type="submit" className="btn btn-primary mt-3 mb-5">Create</button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Create
