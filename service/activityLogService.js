const ActivityLog = require('../model/ActivityLog');

const createActivityLog = async ({
    user,
    action,
    resource,
    resource_id,
    description,
    ip_address
}) => {
    try {
        await ActivityLog.create({
            user: user || null,
            action,
            resource,
            resource_id: resource_id || null,
            description,
            ip_address: ip_address || null,
            created_by: user || null,
            updated_by: user || null
        });
    } catch (error) {
        // Kegagalan pencatatan log tidak boleh menggagalkan
        // proses utama seperti login atau pembuatan item.
        console.error('Gagal mencatat Activity Log:', error.message);
    }
};

module.exports = createActivityLog;