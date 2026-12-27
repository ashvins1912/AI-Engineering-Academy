import pymupdf


def pdf(password=False, scan=False, digital=1):
    with pymupdf.open() as doc:
        for _ in range(digital):
            page = doc.new_page()
            page.insert_text((40, 90), "Invoice 1234 total amount due on Friday 12 January", fontsize=16)
        for _ in range(int(scan)):
            image = page.get_pixmap(matrix=pymupdf.Matrix(2, 2)).tobytes()
            page = doc.new_page()
            page.insert_image(page.rect, stream=image)
        if password:
            return doc.tobytes(encryption=pymupdf.PDF_ENCRYPT_AES_256, user_pw="test", owner_pw="owner")
        return doc.tobytes()
