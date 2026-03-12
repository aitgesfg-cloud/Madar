/**
 * Virtual File System (VFS) Module
 * Handles the nested structure of folders and files in LocalStorage
 */

const VFS = {
    // Structure: { id: 'root', name: 'Root', type: 'folder', children: [], parentId: null }
    
    init() {
        const data = localStorage.getItem('vfs_data');
        if (!data) {
            const root = {
                id: 'root',
                name: 'Root',
                type: 'folder',
                children: [],
                parentId: null,
                createdAt: new Date().toISOString()
            };
            this.save(root);
            return root;
        }
        return JSON.parse(data);
    },

    save(data) {
        localStorage.setItem('vfs_data', JSON.stringify(data));
    },

    // Find a folder by ID in the tree
    findNode(root, id) {
        if (root.id === id) return root;
        if (root.children) {
            for (let child of root.children) {
                const found = this.findNode(child, id);
                if (found) return found;
            }
        }
        return null;
    },

    createFolder(parentId, name) {
        const root = this.init();
        const parent = this.findNode(root, parentId);
        
        if (parent && parent.type === 'folder') {
            const newFolder = {
                id: 'f_' + Date.now(),
                name: name || 'مجلد جديد',
                type: 'folder',
                children: [],
                parentId: parentId,
                createdAt: new Date().toISOString()
            };
            parent.children.push(newFolder);
            this.save(root);
            return newFolder;
        }
        return null;
    },

    addFile(parentId, fileData) {
        const root = this.init();
        const parent = this.findNode(root, parentId);
        
        if (parent && parent.type === 'folder') {
            const newFile = {
                id: 'file_' + Date.now(),
                name: fileData.name,
                size: fileData.size,
                type: 'file',
                mime: fileData.type,
                url: fileData.url, // Cloud URL
                downloadLink: fileData.downloadLink, // Internal sharing link
                parentId: parentId,
                createdAt: new Date().toISOString()
            };
            parent.children.push(newFile);
            this.save(root);
            return newFile;
        }
        return null;
    },

    deleteNode(id) {
        const root = this.init();
        if (id === 'root') return false;

        const removeRecursive = (parent, nodeId) => {
            const index = parent.children.findIndex(c => c.id === nodeId);
            if (index !== -1) {
                parent.children.splice(index, 1);
                return true;
            }
            for (let child of parent.children) {
                if (child.type === 'folder') {
                    if (removeRecursive(child, nodeId)) return true;
                }
            }
            return false;
        };

        const success = removeRecursive(root, id);
        if (success) this.save(root);
        return success;
    },

    renameNode(id, newName) {
        const root = this.init();
        const node = this.findNode(root, id);
        if (node) {
            node.name = newName;
            this.save(root);
            return true;
        }
        return false;
    },

    moveNode(nodeId, newParentId) {
        const root = this.init();
        if (nodeId === newParentId || nodeId === 'root') return false;

        const node = this.findNode(root, nodeId);
        const newParent = this.findNode(root, newParentId);

        if (node && newParent && newParent.type === 'folder') {
            // Remove from old parent
            const oldParent = this.findNode(root, node.parentId);
            if (oldParent) {
                const index = oldParent.children.findIndex(c => c.id === nodeId);
                oldParent.children.splice(index, 1);
            }

            // Add to new parent
            node.parentId = newParentId;
            newParent.children.push(node);
            this.save(root);
            return true;
        }
        return false;
    },

    // Get flat list of all folders for "Move to" selection
    getFolders(node, list = []) {
        if (node.type === 'folder') {
            list.push({ id: node.id, name: node.name });
            if (node.children) {
                node.children.forEach(c => this.getFolders(c, list));
            }
        }
        return list;
    },

    // Get breadcrumbs path from root to current node
    getBredcrumbs(root, id) {
        const path = [];
        let current = this.findNode(root, id);
        while (current) {
            path.unshift({ id: current.id, name: current.name });
            current = current.parentId ? this.findNode(root, current.parentId) : null;
        }
        return path;
    }
};

// Export to window for simple access in non-module environment or use as global
window.VFS = VFS;
