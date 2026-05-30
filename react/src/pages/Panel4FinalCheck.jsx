import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getMenu, approveMenu, rejectMenu } from '../mock/mockApi';
import './Panel4FinalCheck.css';

function Panel4FinalCheck() {
  const { job_id } = useParams();
  const [menu, setMenu] = useState(null);
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [approveText, setApproveText] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [showPushConfirm, setShowPushConfirm] = useState(false);
  const [pageState, setPageState] = useState('review'); // review | approved | pushing | live | rejected

  useEffect(() => {
    getMenu(job_id).then((data) => {
      setMenu(data);
      // simulate 3 versions per dish
      setDishes(
        data.dishes.map((dish) => ({
          ...dish,
          // original OCR version
          original: {
            name: dish.name,
            price: dish.price,
            ingredients: dish.ingredients,
            description: dish.description,
          },
          // fitshield edited version (slightly different for edited dishes)
          fitshield: {
            name: dish.edited_by_admin ? dish.name + ' (edited)' : dish.name,
            price: dish.edited_by_admin ? dish.price + 10 : dish.price,
            ingredients: dish.ingredients,
            description: dish.description,
          },
          // owner version (final)
          owner: {
            name: dish.name,
            price: dish.price,
            ingredients: dish.ingredients,
            description: dish.description,
          },
        }))
      );
      setLoading(false);
    });
  }, [job_id]);

  const isDiff = (a, b) => String(a) !== String(b);

  const handleApprove = async () => {
    setShowPushConfirm(false);
    setPageState('pushing');
    await approveMenu(job_id);
    setPageState('live');
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    await rejectMenu(job_id, rejectReason);
    setPageState('rejected');
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <div className='p4-container'>
        {[1, 2, 3].map((i) => (
          <div key={i} className='p4-skeleton' />
        ))}
      </div>
    );
  }

  // ── Pushing screen ──
  if (pageState === 'pushing') {
    return (
      <div className='p4-fullscreen'>
        <div className='p4-pushing-spinner' />
        <p>Pushing menu to production...</p>
      </div>
    );
  }

  // ── Live screen ──
  if (pageState === 'live') {
    return (
      <div className='p4-fullscreen'>
        <div className='p4-live-icon'>🚀</div>
        <h2>{menu.restaurant.name} is now LIVE!</h2>
        <p className='p4-live-time'>Published at {new Date().toLocaleString()}</p>
        <span className='p4-live-badge'>Menu Live</span>
        <span className='p4-notified-badge'>✓ Owner Notified</span>
      </div>
    );
  }

  // ── Rejected screen ──
  if (pageState === 'rejected') {
    return (
      <div className='p4-fullscreen'>
        <div className='p4-reject-icon'>✕</div>
        <h2>Menu Sent Back to Owner</h2>
        <p>
          Reason: <strong>{rejectReason}</strong>
        </p>
      </div>
    );
  }

  return (
    <div className='p4-container'>
      {/* Status bar */}
      <div className='p4-status-bar'>
        <div className='p4-status-left'>
          <span className='p4-job-id'>Job: {menu.job_id}</span>
          <span className='p4-restaurant'>{menu.restaurant.name}</span>
        </div>
        <span className='p4-status-badge'>Awaiting Final Approval</span>
      </div>

      {/* Column headers */}
      <div className='p4-col-headers'>
        <div className='p4-col-header original'>Original (OCR)</div>
        <div className='p4-col-header fitshield'>Fitshield Edit</div>
        <div className='p4-col-header owner'>Owner Edit</div>
      </div>

      {/* Diff rows */}
      <div className='p4-dish-list'>
        {dishes.map((dish) => {
          const nameChanged =
            isDiff(dish.fitshield.name, dish.owner.name) ||
            isDiff(dish.original.name, dish.fitshield.name);
          const priceChanged =
            isDiff(dish.fitshield.price, dish.owner.price) ||
            isDiff(dish.original.price, dish.fitshield.price);
          const descChanged = isDiff(dish.fitshield.description, dish.owner.description);
          const noDiff = !nameChanged && !priceChanged && !descChanged;

          return (
            <div key={dish.dish_id} className='p4-diff-row'>
              {/* Dish label */}
              <div className='p4-diff-dish-label'>
                {dish.name}
                {noDiff && <span className='p4-no-diff-badge'>No changes</span>}
              </div>

              <div className='p4-diff-cols'>
                {/* Original */}
                <div className='p4-diff-col'>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Name</span>
                    <span className='p4-field-value'>{dish.original.name}</span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Price</span>
                    <span className='p4-field-value'>₹{dish.original.price}</span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Description</span>
                    <span className='p4-field-value'>{dish.original.description}</span>
                  </div>
                </div>

                {/* Fitshield */}
                <div className='p4-diff-col'>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Name</span>
                    <span
                      className={`p4-field-value ${
                        isDiff(dish.original.name, dish.fitshield.name) ? 'p4-changed' : ''
                      }`}
                    >
                      {dish.fitshield.name}
                    </span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Price</span>
                    <span
                      className={`p4-field-value ${
                        isDiff(dish.original.price, dish.fitshield.price) ? 'p4-changed' : ''
                      }`}
                    >
                      ₹{dish.fitshield.price}
                    </span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Description</span>
                    <span className='p4-field-value'>{dish.fitshield.description}</span>
                  </div>
                </div>

                {/* Owner */}
                <div className='p4-diff-col'>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Name</span>
                    <span
                      className={`p4-field-value ${
                        isDiff(dish.fitshield.name, dish.owner.name) ? 'p4-changed' : ''
                      }`}
                    >
                      {dish.owner.name}
                    </span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Price</span>
                    <span
                      className={`p4-field-value ${
                        isDiff(dish.fitshield.price, dish.owner.price) ? 'p4-changed' : ''
                      }`}
                    >
                      ₹{dish.owner.price}
                    </span>
                  </div>
                  <div className='p4-field'>
                    <span className='p4-field-label'>Description</span>
                    <span
                      className={`p4-field-value ${
                        isDiff(dish.fitshield.description, dish.owner.description)
                          ? 'p4-changed'
                          : ''
                      }`}
                    >
                      {dish.owner.description}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Approve section */}
      <div className='p4-approve-section'>
        <p className='p4-approve-label'>
          Type <strong>APPROVE</strong> below to enable production push
        </p>
        <input
          className='p4-approve-input'
          placeholder='Type APPROVE'
          value={approveText}
          onChange={(e) => setApproveText(e.target.value)}
        />
        <button
          className='p4-approve-btn'
          disabled={approveText !== 'APPROVE'}
          onClick={() => setPageState('approved')}
        >
          Approve Menu
        </button>
      </div>

      {/* Push to production — only after approval */}
      {pageState === 'approved' && (
        <div className='p4-push-section'>
          <div className='p4-push-warning'>⚠️ This will make the menu live. Cannot be undone.</div>
          <button className='p4-push-btn' onClick={() => setShowPushConfirm(true)}>
            🚀 Push to Production
          </button>
        </div>
      )}

      {/* Reject section */}
      <div className='p4-reject-section'>
        {!showRejectInput ? (
          <button className='p4-reject-open-btn' onClick={() => setShowRejectInput(true)}>
            Reject & Send Back
          </button>
        ) : (
          <div className='p4-reject-form'>
            <textarea
              className='p4-reject-textarea'
              placeholder='Enter reason for rejection...'
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />
            <div className='p4-reject-actions'>
              <button
                className='p4-reject-confirm-btn'
                disabled={!rejectReason.trim()}
                onClick={handleReject}
              >
                Confirm Reject
              </button>
              <button
                className='p4-cancel-btn'
                onClick={() => {
                  setShowRejectInput(false);
                  setRejectReason('');
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Push confirmation dialog */}
      {showPushConfirm && (
        <div className='p4-overlay'>
          <div className='p4-dialog'>
            <h4>⚠️ Final Warning</h4>
            <p>
              This will make <strong>{menu.restaurant.name}</strong>'s menu live on the platform.
              This cannot be undone.
            </p>
            <div className='p4-dialog-actions'>
              <button className='p4-push-btn' onClick={handleApprove}>
                Yes, Go Live
              </button>
              <button className='p4-cancel-btn' onClick={() => setShowPushConfirm(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Panel4FinalCheck;
