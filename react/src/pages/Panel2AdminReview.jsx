import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getMenu, patchDish, sendToOwner } from '../mock/mockApi';
import ConfidenceBadge from '../components/ConfidenceBadge';
import './Panel2AdminReview.css';

function Panel2AdminReview() {
  const { job_id } = useParams();
  const [menu, setMenu] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [status, setStatus] = useState('pending'); // pending | sending | sent
  const [showSendConfirm, setShowSendConfirm] = useState(false);
  const [showAddDish, setShowAddDish] = useState(false);
  const [newDish, setNewDish] = useState({ name: '', ingredients: '', price: '', description: '' });

  useEffect(() => {
    getMenu(job_id).then((data) => {
      setMenu(data);
      setDishes(data.dishes);
      setLoading(false);
    });
  }, [job_id]);

  const startEdit = (dish) => {
    setEditingId(dish.dish_id);
    setEditData({
      name: dish.name,
      ingredients: dish.ingredients.join(', '),
      price: dish.price,
      description: dish.description,
      tags: dish.tags.join(', '),
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  const saveEdit = async (dish_id) => {
    setSavingId(dish_id);
    const updated = {
      name: editData.name,
      ingredients: editData.ingredients.split(',').map((i) => i.trim()),
      price: Number(editData.price),
      description: editData.description,
      tags: editData.tags.split(',').map((t) => t.trim()),
    };
    await patchDish(job_id, dish_id, updated);
    setDishes((prev) =>
      prev.map((d) => (d.dish_id === dish_id ? { ...d, ...updated, edited_by_admin: true } : d))
    );
    setSavingId(null);
    setEditingId(null);
  };

  const deleteDish = (dish_id) => {
    setDishes((prev) => prev.filter((d) => d.dish_id !== dish_id));
    setDeletingId(null);
  };

  const handleSendToOwner = async () => {
    setShowSendConfirm(false);
    setStatus('sending');
    await sendToOwner(job_id);
    setStatus('sent');
  };

  const addDish = () => {
    const dish = {
      dish_id: `d_new_${Date.now()}`,
      name: newDish.name,
      ingredients: newDish.ingredients.split(',').map((i) => i.trim()),
      price: Number(newDish.price),
      qty: 1,
      description: newDish.description,
      nutrition: { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
      tags: [],
      ocr_confidence: 1.0,
      edited_by_admin: true,
    };
    setDishes((prev) => [...prev, dish]);
    setShowAddDish(false);
    setNewDish({ name: '', ingredients: '', price: '', description: '' });
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className='p2-container'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='p2-skeleton' />
        ))}
      </div>
    );
  }

  return (
    <div className='p2-container'>
      {/* Status bar */}
      <div className='p2-status-bar'>
        <div className='p2-status-left'>
          <span className='p2-job-id'>Job: {menu.job_id}</span>
          <span className='p2-restaurant'>{menu.restaurant.name}</span>
          <span className='p2-submitted'>
            Submitted: {new Date(menu.submitted_at).toLocaleString()}
          </span>
        </div>
        <span className={`p2-status-badge ${status}`}>
          {status === 'sent'
            ? 'Sent to Owner'
            : status === 'sending'
            ? 'Sending...'
            : 'Pending Review'}
        </span>
      </div>

      {/* Action bar */}
      <div className='p2-action-bar'>
        <button className='p2-add-btn' onClick={() => setShowAddDish(true)}>
          + Add Dish
        </button>
        <button
          className='p2-send-btn'
          disabled={status !== 'pending'}
          onClick={() => setShowSendConfirm(true)}
        >
          {status === 'sent' ? '✓ Sent to Owner' : 'Send to Owner'}
        </button>
      </div>

      {/* Side by side layout */}
      <div className='p2-layout'>
        {/* Left — Original OCR */}
        <div className='p2-panel'>
          <h3 className='p2-panel-title'>Original Menu (OCR)</h3>
          {dishes.map((dish) => (
            <div key={dish.dish_id} className='p2-ocr-card'>
              <p className='p2-ocr-name'>{dish.name}</p>
              <p className='p2-ocr-ingredients'>{dish.ingredients.join(', ')}</p>
              <p className='p2-ocr-price'>₹{dish.price}</p>
              <ConfidenceBadge score={dish.ocr_confidence} />
            </div>
          ))}
        </div>

        {/* Right — AI generated + editable */}
        <div className='p2-panel'>
          <h3 className='p2-panel-title'>AI Generated Dishes</h3>
          {dishes.map((dish) => (
            <div key={dish.dish_id} className='p2-dish-card'>
              {editingId === dish.dish_id ? (
                // Edit mode
                <div className='p2-edit-form'>
                  <input
                    value={editData.name}
                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    placeholder='Dish name'
                  />
                  <input
                    value={editData.ingredients}
                    onChange={(e) => setEditData({ ...editData, ingredients: e.target.value })}
                    placeholder='Ingredients (comma separated)'
                  />
                  <input
                    value={editData.price}
                    onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                    placeholder='Price'
                    type='number'
                  />
                  <input
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    placeholder='Description'
                  />
                  <input
                    value={editData.tags}
                    onChange={(e) => setEditData({ ...editData, tags: e.target.value })}
                    placeholder='Tags (comma separated)'
                  />
                  <div className='p2-edit-actions'>
                    <button
                      className='p2-save-btn'
                      onClick={() => saveEdit(dish.dish_id)}
                      disabled={savingId === dish.dish_id}
                    >
                      {savingId === dish.dish_id ? 'Saving...' : 'Save'}
                    </button>
                    <button className='p2-cancel-btn' onClick={cancelEdit}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                // View mode
                <>
                  <div className='p2-dish-header'>
                    <span className='p2-dish-name'>{dish.name}</span>
                    <div className='p2-dish-badges'>
                      {dish.edited_by_admin && <span className='p2-edited-badge'>edited</span>}
                      <ConfidenceBadge score={dish.ocr_confidence} />
                    </div>
                  </div>
                  <p className='p2-dish-ingredients'>{dish.ingredients.join(', ')}</p>
                  <div className='p2-nutrition'>
                    <span>{dish.nutrition.calories} cal</span>
                    <span>{dish.nutrition.protein_g}g protein</span>
                    <span>{dish.nutrition.carbs_g}g carbs</span>
                    <span>{dish.nutrition.fat_g}g fat</span>
                  </div>
                  <div className='p2-tags'>
                    {dish.tags.map((t) => (
                      <span key={t} className='p2-tag'>
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className='p2-dish-actions'>
                    <button className='p2-edit-btn' onClick={() => startEdit(dish)}>
                      Edit
                    </button>
                    <button className='p2-delete-btn' onClick={() => setDeletingId(dish.dish_id)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Delete confirmation */}
      {deletingId && (
        <div className='p2-overlay'>
          <div className='p2-dialog'>
            <p>
              Delete <strong>{dishes.find((d) => d.dish_id === deletingId)?.name}</strong>?
            </p>
            <div className='p2-dialog-actions'>
              <button className='p2-delete-btn' onClick={() => deleteDish(deletingId)}>
                Delete
              </button>
              <button className='p2-cancel-btn' onClick={() => setDeletingId(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Send to owner confirmation */}
      {showSendConfirm && (
        <div className='p2-overlay'>
          <div className='p2-dialog'>
            <p>
              Send menu to <strong>{menu.restaurant.name}</strong> via WhatsApp?
            </p>
            <div className='p2-dialog-actions'>
              <button className='p2-send-btn' onClick={handleSendToOwner}>
                Yes, Send
              </button>
              <button className='p2-cancel-btn' onClick={() => setShowSendConfirm(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add dish dialog */}
      {showAddDish && (
        <div className='p2-overlay'>
          <div className='p2-dialog'>
            <h4>Add Missing Dish</h4>
            <div className='p2-edit-form'>
              <input
                placeholder='Dish name'
                value={newDish.name}
                onChange={(e) => setNewDish({ ...newDish, name: e.target.value })}
              />
              <input
                placeholder='Ingredients (comma separated)'
                value={newDish.ingredients}
                onChange={(e) => setNewDish({ ...newDish, ingredients: e.target.value })}
              />
              <input
                placeholder='Price'
                type='number'
                value={newDish.price}
                onChange={(e) => setNewDish({ ...newDish, price: e.target.value })}
              />
              <input
                placeholder='Description'
                value={newDish.description}
                onChange={(e) => setNewDish({ ...newDish, description: e.target.value })}
              />
            </div>
            <div className='p2-dialog-actions'>
              <button className='p2-save-btn' onClick={addDish} disabled={!newDish.name}>
                Add
              </button>
              <button className='p2-cancel-btn' onClick={() => setShowAddDish(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Panel2AdminReview;
