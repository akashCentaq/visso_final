# Import all models here so Flask-Migrate can detect them
from app.models.user_model import User
from app.models.order_model import Order, ReferenceLink, OrderFile, OrderStatusHistory
from app.models.advertisment_model import Advertisement, AdvertisementFile
from app.models.revision_model import RevisionRequest, RevisionFile, RevisionReferenceLink
from app.models.comment_model import Comment
from app.models.notification_model import Notification
from app.models.download_model import Download
from app.models.organization_model import Organization, OrganizationAsset
from app.models.service_model import Service

# This allows you to import models like: from app.models import User, Order
__all__ = [
    'User',
    'Order',
    'ReferenceLink',
    'OrderFile',
    'OrderStatusHistory',
    'Advertisement',
    'AdvertisementFile',
    'RevisionRequest',
    'RevisionFile',
    'RevisionReferenceLink',
    'Comment',
    'Notification',
    'Download',
    'Organization',
    'OrganizationAsset',
    'Service',
]