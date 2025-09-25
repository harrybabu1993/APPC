import { Delete, Refresh } from "@mui/icons-material";
import { useSelector } from "react-redux";

const CustomHeader = (props) => {

    const { userDetails } = useSelector(state => state)

    return (
        <div className="d-flex justify-content-between align-items-center w-100">
            <div>{props.displayName}</div>
            <div className={props.type === 'success' ? 'grid-message' : 'text-danger'}>{props.message}</div>
            {userDetails.access_type !== 'Read' && <div>
                <button className='grid-save-button' type="button" disabled={props.disableAddrow} onClick={props.handleAddRow} style={{ background: '#4b81b0', color: 'white', marginRight: 10, padding: '2px 5px', borderRadius: 50 }} >Add New</button>
                <button className='grid-save-button' type="button" disabled={props.disableSave} onClick={props.handleSaveData}  >Update</button>
                <button className='grid-save-button bg-danger ml-2' disabled={props.disableDelete} type="button" onClick={props.handleDelete}  >Delete  </button>
                <button className='grid-save-button bg-info ml-2' type="button" onClick={props.resetGrid}  ><Refresh sx={{ fontSize: 16, lineHeight: 0, padding: 0 }} />  </button>
            </div>
            }
        </div>

    )
}

export default CustomHeader;