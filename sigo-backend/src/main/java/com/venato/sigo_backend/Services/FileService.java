package com.venato.sigo_backend.Services;

import com.mongodb.BasicDBObject;
import com.mongodb.DBObject;
import com.mongodb.client.gridfs.GridFSFindIterable;
import com.mongodb.client.gridfs.model.GridFSFile;
import com.venato.sigo_backend.Entities.FileEntity;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.gridfs.GridFsTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

@Service
public class FileService {

    private final GridFsTemplate template;

    @Autowired
    public FileService(@Qualifier("secondaryGridFsTemplate") GridFsTemplate template) {
        this.template = template;
    }

    public String uploadFile(MultipartFile upload, String rut, String solicitudId) throws IOException {
        DBObject metadata = new BasicDBObject();
        metadata.put("fileSize", upload.getSize());
        metadata.put("rut", rut);
        metadata.put("solicitudId", solicitudId);

        Object fileID = template.store(upload.getInputStream(), upload.getOriginalFilename(), upload.getContentType(), metadata);

        return fileID.toString();
    }

    public List<FileEntity> getFilesByRut(String rut) {
        Query query = new Query();
        query.addCriteria(Criteria.where("metadata.rut").is(rut));

        GridFSFindIterable gridFSFiles = template.find(query);

        List<FileEntity> fileList = new ArrayList<>();
        for (GridFSFile gridFSFile : gridFSFiles) {
            FileEntity fileEntity = mapGridFSFileToFileEntity(gridFSFile);
            fileList.add(fileEntity);
        }

        return fileList;
    }

    private FileEntity mapGridFSFileToFileEntity(GridFSFile gridFSFile) {
        FileEntity fileEntity = new FileEntity();
        fileEntity.setId(gridFSFile.getObjectId().toHexString());
        fileEntity.setFilename(gridFSFile.getFilename());
        fileEntity.setFileType(gridFSFile.getMetadata().get("_contentType").toString());
        fileEntity.setSolicitudId(gridFSFile.getMetadata().get("solicitudId").toString());
        return fileEntity;
    }

    public FileEntity downloadFileByRutAndSolicitudId(String rut, String solicitudId) throws IOException {
        Query query = new Query(
                Criteria.where("metadata.rut").is(rut)
                        .and("metadata.solicitudId").is(solicitudId)
        );

        GridFSFile gridFSFile = template.findOne(query);

        FileEntity loadFile = new FileEntity();

        if (gridFSFile != null && gridFSFile.getMetadata() != null) {
            loadFile.setFilename(gridFSFile.getFilename());
            loadFile.setFileType(gridFSFile.getMetadata().get("_contentType").toString());

            InputStream inputStream = template.getResource(gridFSFile).getInputStream();
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

            byte[] buffer = new byte[1024];
            int len;
            while ((len = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, len);
            }

            loadFile.setFile(outputStream.toByteArray());

            inputStream.close();
            outputStream.close();
        }

        return loadFile;
    }


    //borrar archivo
    public boolean deleteFileById(String solicitudId) {
        try {
            template.delete(new Query(Criteria.where("_id").is(solicitudId)));
            return true;
        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
    

}