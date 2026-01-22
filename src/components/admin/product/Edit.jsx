import React, { useEffect, useMemo, useRef, useState } from 'react'
import Layout from '../../common/Layout'
import { Link, useNavigate, useParams } from 'react-router-dom'
import LeftSide from '../../common/LeftSide'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import JoditEditor from 'jodit-react';
import { adminToken, apiUrl } from '../../common/http'

const Edit = ({ placeholder }) => {

  const editor = useRef(null);
  const [content, setContent] = useState('');
  const [disable, setDisable] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [sizesChecked, setSizesChecked] = useState([]);
  const [productImages, setProductImages] = useState([]);
  const navigate = useNavigate();
  const params = useParams();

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
    reset,
    setError,
    formState: { errors },
  } = useForm({
    // Use synchronous default values; product data will be fetched separately
    defaultValues: {}
  });



  const saveProduct = async (data) => {
    // ensure numeric price fields and enforce safe max to avoid DB out-of-range errors
    const MAX_PRICE = 99999999.99; // adjust based on DB decimal precision (8,2) example

    // coerce possible string values to numbers when fields are numeric
    const priceVal = parseFloat(data.price);
    const comparePriceVal = data.compare_price ? parseFloat(data.compare_price) : null;

    // client-side validation for numeric range
    if (Number.isNaN(priceVal) || priceVal < 0 || priceVal > MAX_PRICE) {
      setDisable(false);
      setError('price', { message: `Price must be a number between 0 and ${MAX_PRICE}` });
      return;
    }

    if (comparePriceVal !== null && (Number.isNaN(comparePriceVal) || comparePriceVal < 0 || comparePriceVal > MAX_PRICE)) {
      setDisable(false);
      setError('compare_price', { message: `Compare Price must be a number between 0 and ${MAX_PRICE}` });
      return;
    }

    const formData = { ...data, description: content };
    console.debug('Saving product with payload:', formData);
    // return;
    setDisable(true);
    try {
      // Update existing product
      const res = await fetch(`${apiUrl}/products/${params.id}`, {
        method: 'PUT',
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
        const text = await res.text().catch(() => '');
        console.error('Failed to parse JSON response from server:', text);
        setDisable(false);
        toast.error('Server returned an invalid response');
        return;
      }
      setDisable(false);

      if (result && result.status == 200) {
        toast.success(result.message || 'Product updated successfully');
        navigate('/admin/products');
      } else {
        toast.error(result.message || 'Something went wrong');
        const formErrors = result && result.errors ? result.errors : {};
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

  const fetchProduct = async () => {
    if (!params?.id) return;
    try {
      const res = await fetch(`${apiUrl}/products/${params.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
      });

      const result = await res.json();
      if (result && result.status == 200) {
        const p = result.data;
        setProductImages(p.product_images || []);
        setSizesChecked(result.productSizes || []);
        // setGallery(p.gallery || []);
        setContent(p.description || '');
        reset({
          title: p.title,
          category: p.category_id,
          brand: p.brand_id,
          sku: p.sku,
          qty: p.qty,
          short_description: p.short_description,
          description: p.description,
          price: p.price,
          compare_price: p.compare_price,
          barcode: p.barcode,
          status: p.status,
          is_featured: p.is_featured,
          gallery: p.gallery
        });
      } else {
        toast.error(result.message || 'Failed to fetch product');
      }
    } catch (err) {
      console.error(err);
      toast.error('Network or server error');
    }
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

  const handleFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
      formData.append('product_id', product.id); // ⭐ VERY IMPORTANT
    setDisable(true);

    try {
      const res = await fetch(`${apiUrl}/save-product-image`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${adminToken()}`
        },
        body: formData
      });

      const result = await res.json();
      if (result.status == 200) {
        setProductImages(prev => [...prev, result.data]);
        setGallery(prev => [...prev, result.data]);
      } else {
        toast.error(result.errors?.image?.[0] || result.message || 'Upload failed');
      }

      setDisable(false);
      e.target.value = '';
    } catch (err) {
      setDisable(false);
      console.error(err);
      toast.error('Network or server error');
    }
  }

  const deleteImage = async (id) => {
    if(confirm("Are you sure you want to delete image?")){
 const res = await fetch(`${apiUrl}/delete-product-image/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${adminToken()}`
      }
    })
      .then(res => res.json())
      .then((result) => {
        if (result.status == 200) {
          const newProductImages = productImages.filter(productImages => productImages.id != id);
          setProductImages(newProductImages);
          toast.success(result.message);
        } else{
          toast.error(result.message);
        }
      })
    }
   
  }


  const changeImage = async (image) => {
    const res = await fetch(`${apiUrl}/change-product-default-image?product_id=${params.id}&image=${image}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${adminToken()}`
      }
    })
      .then(res => res.json())
      .then((result) => {
        if (result.status == 200) {
          toast.success('Default image changed successfully');
        } else {
          toast.error(result.message || 'Failed to change default image');
        }
      })

  }

  useEffect(() => {
    fetchCategories();
    fetchBrands();
    fetchProduct();
    fetchSizes();
  }, [params.id]);

  return (
    <Layout>
      <div className="container">
        <div className="row">
          <div className="d-flex justify-content-between mt-5 pb-3">
            <h4 className="h4 pb-0 mb-0">Products / Edit</h4>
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
                            required: 'Price is required',
                            valueAsNumber: true
                          })
                          }
                          className={`form-control ${errors.price && 'is-invalid'}`}
                          type="number" step="0.01" min="0" max="99999999.99" placeholder='Price' />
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
                          ...register("compare_price", { valueAsNumber: true })
                          }
                          type="number" step="0.01" min="0" max="99999999.99" className='form-control' placeholder='Compare Price' />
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
                        <option value="yes">Yes</option>
                        <option value="no">No</option>
                      </select>
                      {
                        errors.is_featured &&
                        <p className="invalid-feedback">{errors.is_featured?.message}</p>
                      }
                    </div>

                  </div>

                  <div className='mb-3'>
                    <label htmlFor="" className='form-label'>Sizes</label>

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
                        productImages && productImages.map((productImage, index) => {
                          return (
                            <div className="col-md-3 mb-3" key={`image-${index}`}>
                              <div className="card shadow-sm">
                                <img src={productImage.image_url} alt="Gallery" className="w-100" />
                              </div>
                              <button type="button" className="btn btn-danger mt-3 w-100" onClick={() => deleteImage(productImage.id)}>Remove</button>
                              <button type="button" className="btn btn-secondary mt-3 w-100" onClick={() => changeImage(productImage.image)}>Set as Default</button>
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
                type="submit" className="btn btn-primary mt-3 mb-5">Update</button>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Edit
